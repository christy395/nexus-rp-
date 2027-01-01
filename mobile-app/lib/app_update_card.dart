import 'dart:convert';
import 'dart:io';

import 'package:background_downloader/background_downloader.dart';
import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';
import 'package:package_info_plus/package_info_plus.dart';

class MobileRelease {
  const MobileRelease({
    required this.version,
    required this.apkUrl,
    required this.sha256,
    required this.notes,
  });

  final String version;
  final String apkUrl;
  final String sha256;
  final String notes;
}

class AppUpdateService {
  static const _apiUrl =
      'https://api.github.com/repos/christy395/nexus-rp-/releases?per_page=30';
  static const _feedUrl =
      'https://github.com/christy395/nexus-rp-/releases.atom';
  static const _releaseBase =
      'https://github.com/christy395/nexus-rp-/releases/download';

  /// Preview builds use the GitHub Actions run number as Android version code.
  static String? newerVersionLabel({
    required String tag,
    required String installedVersion,
    required String installedBuildNumber,
  }) {
    if (tag.startsWith('mobile-preview-')) {
      final releaseNumber =
          int.tryParse(tag.substring('mobile-preview-'.length));
      final installedNumber = int.tryParse(installedBuildNumber) ?? 0;
      if (releaseNumber == null || releaseNumber <= installedNumber) {
        return null;
      }
      return 'Preview ' + releaseNumber.toString();
    }

    if (tag.startsWith('mobile-v')) {
      final version = tag.substring('mobile-v'.length);
      if (_compareVersions(version, installedVersion) <= 0) return null;
      return version;
    }

    return null;
  }

  static Future<MobileRelease?> checkForUpdate() async {
    final packageInfo = await PackageInfo.fromPlatform();
    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 12)
      ..idleTimeout = const Duration(seconds: 12);

    try {
      List<Map<String, dynamic>> releases;

      // The Atom feed uses github.com, the same host as APK downloads.
      // It also works when api.github.com DNS is unavailable.
      try {
        final feed = await _getText(client, Uri.parse(_feedUrl));
        final tags = _tagsFromAtomFeed(feed);
        if (tags.isEmpty) {
          throw const FormatException('No releases found in the GitHub feed.');
        }
        releases = tags
            .map((tag) => <String, dynamic>{
                  'tag_name': tag,
                  'draft': false,
                  'prerelease': tag.startsWith('mobile-preview-'),
                  'body': '',
                })
            .toList();
      } catch (_) {
        // Fallback for networks/proxies that block the Atom feed.
        final responseText = await _getText(client, Uri.parse(_apiUrl));
        final decoded = jsonDecode(responseText);
        if (decoded is! List) {
          throw const FormatException('Invalid release list from GitHub.');
        }
        releases = decoded
            .whereType<Map>()
            .map((item) => Map<String, dynamic>.from(item))
            .toList();
      }

      for (final release in releases) {
        if (release['draft'] == true) continue;

        final tag = release['tag_name'] as String? ?? '';
        final versionLabel = newerVersionLabel(
          tag: tag,
          installedVersion: packageInfo.version,
          installedBuildNumber: packageInfo.buildNumber,
        );
        if (versionLabel == null) continue;

        final encodedTag = Uri.encodeComponent(tag);
        final assetBase = _releaseBase + '/' + encodedTag;
        final apkUrl = assetBase + '/nexus-rp.apk';
        final checksumUrl = assetBase + '/nexus-rp.apk.sha256';

        final checksumText =
            await _getText(client, Uri.parse(checksumUrl));
        final match =
            RegExp(r'\b[a-fA-F0-9]{64}\b').firstMatch(checksumText.trim());
        if (match == null) {
          throw const FormatException(
            'The release checksum is missing or invalid.',
          );
        }

        return MobileRelease(
          version: versionLabel,
          apkUrl: apkUrl,
          sha256: match.group(0)!.toLowerCase(),
          notes: (release['body'] as String? ?? '').trim(),
        );
      }

      return null;
    } finally {
      client.close(force: true);
    }
  }

  static Future<String> _getText(HttpClient client, Uri uri) async {
    final request = await client.getUrl(uri).timeout(
          const Duration(seconds: 15),
        );
    request.headers
      ..set(HttpHeaders.acceptHeader, 'application/atom+xml, application/json, text/plain')
      ..set(HttpHeaders.userAgentHeader, 'NEXUS-RP-Android');
    final response = await request.close().timeout(
          const Duration(seconds: 20),
        );
    if (response.statusCode != HttpStatus.ok) {
      throw HttpException(
        'Update service returned HTTP ' + response.statusCode.toString() + '.',
        uri: uri,
      );
    }
    return response.transform(utf8.decoder).join();
  }

  static List<String> _tagsFromAtomFeed(String xml) {
    final tags = <String>[];
    final entries = RegExp(
      r'<entry\b[^>]*>([\s\S]*?)<\/entry>',
      caseSensitive: false,
    );
    for (final entry in entries.allMatches(xml)) {
      final body = entry.group(1) ?? '';
      final match = RegExp(
        r'/releases/tag/([^"?#&<\s]+)',
        caseSensitive: false,
      ).firstMatch(body);
      if (match == null) continue;
      final tag = Uri.decodeComponent(match.group(1)!);
      if ((tag.startsWith('mobile-preview-') ||
              tag.startsWith('mobile-v')) &&
          !tags.contains(tag)) {
        tags.add(tag);
      }
    }
    return tags;
  }

  static int _compareVersions(String left, String right) {
    final leftParts = RegExp(r'\d+')
        .allMatches(left)
        .map((match) => int.parse(match.group(0)!))
        .toList();
    final rightParts = RegExp(r'\d+')
        .allMatches(right)
        .map((match) => int.parse(match.group(0)!))
        .toList();
    final length = leftParts.length > rightParts.length
        ? leftParts.length
        : rightParts.length;

    for (var index = 0; index < length; index++) {
      final leftPart = index < leftParts.length ? leftParts[index] : 0;
      final rightPart = index < rightParts.length ? rightParts[index] : 0;
      if (leftPart != rightPart) return leftPart.compareTo(rightPart);
    }
    return 0;
  }
}

class AppUpdateCard extends StatefulWidget {
  const AppUpdateCard({super.key});

  @override
  State<AppUpdateCard> createState() => _AppUpdateCardState();
}

class _AppUpdateCardState extends State<AppUpdateCard> {
  MobileRelease? _release;
  Transfer? _transfer;
  File? _verifiedApk;
  bool _checking = true;
  bool _downloading = false;
  String _message = 'Checking for updates…';
  String? _error;

  @override
  void initState() {
    super.initState();
    _initialize();
  }

  Future<void> _initialize() async {
    try {
      await FileDownloader().start(autoCleanDatabase: true);
      FileDownloader().configureNotification(
        running: const TaskNotification(
          'NEXUS RP update',
          'Downloading {filename} · {progress}',
        ),
        complete: const TaskNotification(
          'NEXUS RP update ready',
          'Open NEXUS RP to verify and install this update.',
        ),
        error: const TaskNotification(
          'NEXUS RP update failed',
          'Open NEXUS RP to retry the download.',
        ),
        progressBar: true,
        tapOpensFile: false,
      );
      await _checkForUpdates();
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _checking = false;
        _message = 'Update service could not start.';
        _error = error.toString();
      });
    }
  }

  Future<void> _checkForUpdates() async {
    setState(() {
      _checking = true;
      _error = null;
      _message = 'Checking for updates…';
      _verifiedApk = null;
    });

    try {
      final release = await AppUpdateService.checkForUpdate();
      if (!mounted) return;
      setState(() {
        _release = release;
        _checking = false;
        _message = release == null
            ? 'You are up to date, or no mobile release has been published yet.'
            : 'NEXUS RP ${release.version} is available.';
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _checking = false;
        _message = 'Could not check for updates.';
        _error = error.toString();
      });
    }
  }

  Future<void> _downloadUpdate() async {
    final release = _release;
    if (release == null || _downloading) return;

    setState(() {
      _downloading = true;
      _verifiedApk = null;
      _error = null;
      _message = 'Starting background download…';
      _transfer = null;
    });

    try {
      final downloader = FileDownloader();
      var notificationPermission = await downloader.permissions
          .status(PermissionType.notifications);
      if (notificationPermission != PermissionStatus.granted) {
        notificationPermission = await downloader.permissions
            .request(PermissionType.notifications);
      }

      final hints = <TransferHint>{TransferHint.largeFile};
      if (notificationPermission == PermissionStatus.granted) {
        hints.add(TransferHint.userInitiated);
      }

      final task = DownloadTask(
        url: release.apkUrl,
        filename: 'nexus-rp-${release.version}.apk',
        baseDirectory: BaseDirectory.applicationSupport,
        directory: 'updates',
        updates: Updates.statusAndProgress,
        allowPause: true,
        retries: 3,
        transferHints: hints,
      );

      final transfer = await FileDownloader().transfers.getOrStart(task);
      if (!mounted) return;
      setState(() {
        _transfer = transfer;
        _message = 'Downloading in the background…';
      });

      final file = await transfer.file;
      final actualHash = sha256.convert(await file.readAsBytes()).toString();
      if (actualHash.toLowerCase() != release.sha256) {
        await file.delete();
        throw const FormatException(
          'APK verification failed. The downloaded file was deleted.',
        );
      }

      if (!mounted) return;
      setState(() {
        _downloading = false;
        _verifiedApk = file;
        _message = 'Download complete. APK checksum verified.';
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _downloading = false;
        _message = 'Update download did not complete.';
        _error = error.toString();
      });
    }
  }

  Future<void> _installUpdate() async {
    final apk = _verifiedApk;
    if (apk == null) return;

    try {
      final result = await FileDownloader().openFile(
        filePath: apk.path,
        mimeType: 'application/vnd.android.package-archive',
      );
      if (!mounted) return;
      setState(() {
        _message =
            'Android installer opened. Review the update and approve installation there. ($result)';
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.toString();
        _message = 'Could not open the Android installer.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.system_update_alt_rounded,
                    color: Color(0xFFC4B5FD)),
                const SizedBox(width: 10),
                const Expanded(
                  child: Text(
                    'App updates',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                  ),
                ),
                IconButton(
                  tooltip: 'Check for updates',
                  onPressed: _checking || _downloading
                      ? null
                      : _checkForUpdates,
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
                          ? 'Download in progress'
                          : '${(progress * 100).toStringAsFixed(0)}% downloaded',
                      style: const TextStyle(color: Colors.white60),
                    ),
                  ],
                ),
              ),
            ],
            if (_release != null) ...[
              const SizedBox(height: 10),
              Text(
                'Version ${_release!.version}',
                style: const TextStyle(
                    color: Color(0xFFC4B5FD), fontWeight: FontWeight.w700),
              ),
              if (_release!.notes.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    _release!.notes,
                    maxLines: 4,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(color: Colors.white60),
                  ),
                ),
              if (_verifiedApk == null)
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: _downloading ? null : _downloadUpdate,
                    icon: const Icon(Icons.download_rounded),
                    label: const Text('Download update in background'),
                  ),
                ),
            ],
            if (_verifiedApk != null) ...[
              const SizedBox(height: 8),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: _installUpdate,
                  icon: const Icon(Icons.install_mobile_rounded),
                  label: const Text('Install update'),
                ),
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(
                _error!,
                style: const TextStyle(color: Colors.redAccent, fontSize: 12),
              ),
            ],
            const SizedBox(height: 4),
            const Text(
              'Downloads continue while the app is in the background. Android still asks you to confirm APK installation.',
              style: TextStyle(color: Colors.white54, fontSize: 12, height: 1.35),
            ),
          ],
        ),
      ),
    );
  }
}
