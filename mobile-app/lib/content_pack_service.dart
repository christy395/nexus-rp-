import 'dart:convert';
import 'dart:io';
import 'dart:isolate';

import 'package:archive/archive_io.dart';
import 'package:background_downloader/background_downloader.dart';
import 'package:crypto/crypto.dart';
import 'package:path_provider/path_provider.dart';

class NexusContentPack {
  const NexusContentPack({
    required this.version,
    required this.downloadUrl,
    required this.sha256,
    required this.sizeBytes,
  });

  final String version;
  final String downloadUrl;
  final String sha256;
  final int sizeBytes;
}

class NexusContentPackService {
  static const _releasesUrl =
      'https://api.github.com/repos/christy395/nexus-rp-/releases?per_page=30';

  static Future<NexusContentPack?> latestPack() async {
    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 12)
      ..idleTimeout = const Duration(seconds: 12);
    try {
      final request = await client.getUrl(Uri.parse(_releasesUrl));
      request.headers
        ..set(HttpHeaders.acceptHeader, 'application/vnd.github+json')
        ..set(HttpHeaders.userAgentHeader, 'NEXUS-RP-Android');
      final response = await request.close().timeout(
            const Duration(seconds: 20),
          );
      if (response.statusCode != HttpStatus.ok) {
        throw HttpException(
          'Content catalogue returned HTTP ' + response.statusCode.toString() + '.',
          uri: Uri.parse(_releasesUrl),
        );
      }
      final decoded = jsonDecode(await response.transform(utf8.decoder).join());
      if (decoded is! List) {
        throw const FormatException('Invalid content catalogue response.');
      }

      for (final value in decoded) {
        if (value is! Map) continue;
        final release = Map<String, dynamic>.from(value);
        if (release['draft'] == true) continue;
        final assets = (release['assets'] as List? ?? const [])
            .whereType<Map>()
            .map((asset) => Map<String, dynamic>.from(asset))
            .toList();
        final zip = assets.where((a) => a['name'] == 'nexus-city-pack.zip');
        final checksum = assets.where(
          (a) => a['name'] == 'nexus-city-pack.zip.sha256',
        );
        if (zip.isEmpty || checksum.isEmpty) continue;

        final zipAsset = zip.first;
        final checksumAsset = checksum.first;
        final checksumUrl = checksumAsset['browser_download_url']?.toString();
        final downloadUrl = zipAsset['browser_download_url']?.toString();
        if (checksumUrl == null || downloadUrl == null) continue;

        final checksumRequest = await client.getUrl(Uri.parse(checksumUrl));
        checksumRequest.headers
            .set(HttpHeaders.userAgentHeader, 'NEXUS-RP-Android');
        final checksumResponse = await checksumRequest.close().timeout(
              const Duration(seconds: 20),
            );
        if (checksumResponse.statusCode != HttpStatus.ok) continue;
        final checksumText =
            await checksumResponse.transform(utf8.decoder).join();
        final match = RegExp(r'\b[a-fA-F0-9]{64}\b')
            .firstMatch(checksumText.trim());
        if (match == null) continue;

        return NexusContentPack(
          version: release['tag_name']?.toString() ?? 'preview',
          downloadUrl: downloadUrl,
          sha256: match.group(0)!.toLowerCase(),
          sizeBytes: (zipAsset['size'] as num?)?.toInt() ?? 0,
        );
      }
      return null;
    } finally {
      client.close(force: true);
    }
  }

  static Future<String?> installedIndexPath() async {
    final support = await getApplicationSupportDirectory();
    final index = File(
      support.path + Platform.pathSeparator + 'nexus-world' +
      Platform.pathSeparator + 'installed' + Platform.pathSeparator + 'index.html',
    );
    return await index.exists() ? index.path : null;
  }

  static Future<String> installedVersion() async {
    final support = await getApplicationSupportDirectory();
    final file = File(
      support.path + Platform.pathSeparator + 'nexus-world' +
      Platform.pathSeparator + 'installed' + Platform.pathSeparator + '.version',
    );
    if (!await file.exists()) return '';
    return (await file.readAsString()).trim();
  }

  static Future<void> downloadAndInstall(
    NexusContentPack pack, {
    required void Function(Transfer transfer) onTransfer,
  }) async {
    final downloader = FileDownloader();
    await downloader.start(autoCleanDatabase: false);
    downloader.configureNotification(
      running: const TaskNotification(
        'NEXUS RP city download',
        'Downloading {filename} · {progress}',
      ),
      complete: const TaskNotification(
        'NEXUS RP city pack downloaded',
        'Open NEXUS RP to finish installing the city files.',
      ),
      error: const TaskNotification(
        'NEXUS RP city download failed',
        'Open NEXUS RP to retry the download.',
      ),
      progressBar: true,
      tapOpensFile: false,
    );

    final safeVersion =
        pack.version.replaceAll(RegExp(r'[^A-Za-z0-9_-]'), '-');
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
      url: pack.downloadUrl,
      filename: 'nexus-city-' + safeVersion + '.zip',
      baseDirectory: BaseDirectory.applicationSupport,
      directory: 'nexus-world/downloads',
      updates: Updates.statusAndProgress,
      allowPause: true,
      retries: 4,
      transferHints: hints,
      taskId: 'nexus-city-' + safeVersion,
    );

    final transfer = await downloader.transfers.getOrStart(task);
    onTransfer(transfer);
    final downloadedFile = await transfer.file;
    final downloadedPath = downloadedFile.path;
    final actualHash = await Isolate.run(() async {
      final digest = await sha256.bind(File(downloadedPath).openRead()).first;
      return digest.toString().toLowerCase();
    });
    if (actualHash != pack.sha256) {
      await downloadedFile.delete();
      throw const FormatException(
        'City files failed SHA-256 verification. The incomplete or changed download was removed.',
      );
    }

    final support = await getApplicationSupportDirectory();
    final root = Directory(
      support.path + Platform.pathSeparator + 'nexus-world',
    );
    final staging = Directory(root.path + Platform.pathSeparator + 'staging');
    final installed = Directory(root.path + Platform.pathSeparator + 'installed');
    final backup = Directory(root.path + Platform.pathSeparator + 'previous');
    await root.create(recursive: true);
    if (await staging.exists()) await staging.delete(recursive: true);

    final downloadPath = downloadedFile.path;
    final stagingPath = staging.path;
    await Isolate.run(() async {
      final input = InputFileStream(downloadPath);
      try {
        final archive = ZipDecoder().decodeStream(input);
        await extractArchiveToDisk(archive, stagingPath);
      } finally {
        input.close();
      }
    });

    final indexFile =
        File(staging.path + Platform.pathSeparator + 'index.html');
    if (!await indexFile.exists()) {
      await staging.delete(recursive: true);
      throw const FormatException(
        'This city pack is missing index.html and cannot be installed.',
      );
    }

    final versionFile =
        File(staging.path + Platform.pathSeparator + '.version');
    await versionFile.writeAsString(pack.version, flush: true);

    if (await backup.exists()) await backup.delete(recursive: true);
    if (await installed.exists()) await installed.rename(backup.path);
    try {
      await staging.rename(installed.path);
      if (await backup.exists()) await backup.delete(recursive: true);
    } catch (_) {
      if (!await installed.exists() && await backup.exists()) {
        await backup.rename(installed.path);
      }
      rethrow;
    }
    await downloadedFile.delete();
  }
}
