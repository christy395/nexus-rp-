import 'package:background_downloader/background_downloader.dart';
import 'package:flutter/material.dart';

import 'content_pack_service.dart';

class NexusContentPackCard extends StatefulWidget {
  const NexusContentPackCard({super.key});

  @override
  State<NexusContentPackCard> createState() => _NexusContentPackCardState();
}

class _NexusContentPackCardState extends State<NexusContentPackCard> {
  NexusContentPack? _pack;
  Transfer? _transfer;
  bool _checking = true;
  bool _downloading = false;
  bool _installed = false;
  String _message = 'Checking for city files…';
  String? _error;

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    setState(() {
      _checking = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        NexusContentPackService.latestPack(),
        NexusContentPackService.installedIndexPath(),
      ]);
      final pack = results[0] as NexusContentPack?;
      final indexPath = results[1] as String?;
      final version = await NexusContentPackService.installedVersion();
      if (!mounted) return;
      setState(() {
        _pack = pack;
        _installed = indexPath != null &&
            (pack == null || version == pack.version);
        _message = pack == null
            ? 'No downloadable city pack has been published yet. This app still includes the small local preview.'
            : _installed
                ? 'City files ' + pack.version + ' are installed and ready.'
                : 'City files ' + pack.version + ' are available to download.';
        _checking = false;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _checking = false;
        _error = error.toString();
        _message = 'Could not check the city content catalogue.';
      });
    }
  }

  Future<void> _download() async {
    final pack = _pack;
    if (pack == null || _downloading) return;
    setState(() {
      _downloading = true;
      _error = null;
      _message = 'Starting resumable background download…';
      _transfer = null;
    });
    try {
      await NexusContentPackService.downloadAndInstall(
        pack,
        onTransfer: (transfer) {
          if (mounted) setState(() => _transfer = transfer);
        },
      );
      if (!mounted) return;
      setState(() {
        _installed = true;
        _downloading = false;
        _message = 'City pack downloaded, verified and installed.';
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _downloading = false;
        _error = error.toString();
        _message = 'The city download did not finish.';
      });
    }
  }

  static String _sizeLabel(int bytes) {
    if (bytes >= 1024 * 1024 * 1024) {
      return (bytes / (1024 * 1024 * 1024)).toStringAsFixed(2) + ' GB';
    }
    if (bytes >= 1024 * 1024) {
      return (bytes / (1024 * 1024)).toStringAsFixed(1) + ' MB';
    }
    if (bytes >= 1024) return (bytes / 1024).toStringAsFixed(0) + ' KB';
    return bytes.toString() + ' B';
  }

  @override
  Widget build(BuildContext context) {
    final pack = _pack;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.map_rounded, color: Color(0xFFC4B5FD)),
                const SizedBox(width: 10),
                const Expanded(
                  child: Text(
                    'City files & map',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                  ),
                ),
                IconButton(
                  tooltip: 'Check city files',
                  onPressed: _checking || _downloading ? null : _refresh,
                  icon: const Icon(Icons.refresh_rounded),
                ),
              ],
            ),
            Text(_message,
                style: const TextStyle(color: Colors.white70, height: 1.4)),
            if (_checking) ...[
              const SizedBox(height: 12),
              const LinearProgressIndicator(),
            ],
            if (pack != null) ...[
              const SizedBox(height: 10),
              Row(
                children: [
                  const Icon(Icons.storage_rounded,
                      size: 17, color: Color(0xFFD6C4F5)),
                  const SizedBox(width: 7),
                  Text(_sizeLabel(pack.sizeBytes),
                      style: const TextStyle(
                          color: Color(0xFFE8D9FF),
                          fontWeight: FontWeight.w800)),
                  const Spacer(),
                  Text(pack.version,
                      style: const TextStyle(
                          color: Colors.white54, fontSize: 11)),
                ],
              ),
            ],
            if (_transfer != null && _downloading) ...[
              const SizedBox(height: 12),
              ValueListenableBuilder<double?>(
                valueListenable: _transfer!.progressNotifier,
                builder: (context, progress, _) => Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    LinearProgressIndicator(value: progress),
                    const SizedBox(height: 6),
                    Text(
                      progress == null
                          ? 'Downloading in background…'
                          : (progress * 100).toStringAsFixed(0) + '% downloaded',
                      style: const TextStyle(color: Colors.white60),
                    ),
                  ],
                ),
              ),
            ],
            if (pack != null && !_installed) ...[
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: _downloading || _checking ? null : _download,
                  icon: const Icon(Icons.downloading_rounded),
                  label: const Text('Download map & game files'),
                ),
              ),
            ],
            if (_installed)
              const Padding(
                padding: EdgeInsets.only(top: 10),
                child: Row(
                  children: [
                    Icon(Icons.check_circle_rounded,
                        color: Color(0xFF74D6A4), size: 18),
                    SizedBox(width: 7),
                    Text('INSTALLED',
                        style: TextStyle(
                            color: Color(0xFF74D6A4),
                            fontWeight: FontWeight.w900,
                            fontSize: 11)),
                  ],
                ),
              ),
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(_error!,
                  style: const TextStyle(
                      color: Colors.redAccent, fontSize: 12)),
            ],
            const SizedBox(height: 8),
            const Text(
              'Downloads use Android background scheduling, can resume after interruptions and are checksum-verified before installation. Keep enough free storage for the download and extracted files.',
              style:
                  TextStyle(color: Colors.white54, fontSize: 12, height: 1.4),
            ),
          ],
        ),
      ),
    );
  }
}
