import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'account_service.dart';

class NexusCityStatus {
  const NexusCityStatus({
    required this.onlinePlayers,
    required this.playerLimit,
  });

  final int onlinePlayers;
  final int playerLimit;

  factory NexusCityStatus.fromJson(Map<String, dynamic> json) {
    if (json['ok'] != true) {
      throw const FormatException('The NEXUS city service is not ready.');
    }

    final onlinePlayers = _readInt(json['onlinePlayers']);
    final playerLimit = _readInt(json['configuredPlayerLimit']);
    if (onlinePlayers < 0 || playerLimit < 1) {
      throw const FormatException('The NEXUS city returned invalid server status.');
    }

    return NexusCityStatus(
      onlinePlayers: onlinePlayers,
      playerLimit: playerLimit,
    );
  }

  static int _readInt(dynamic value) {
    if (value is int) return value;
    if (value is num) return value.toInt();
    return int.tryParse(value?.toString() ?? '') ?? -1;
  }
}

class NexusOnlineService {
  const NexusOnlineService();

  Future<NexusCityStatus> fetchStatus() async {
    if (!NexusAccountService.isConfigured) {
      throw const FormatException('The NEXUS online service URL is not configured.');
    }

    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 7)
      ..idleTimeout = const Duration(seconds: 7);
    try {
      final uri = Uri.parse(NexusAccountService.apiBaseUrl).resolve('api/health');
      final request = await client.getUrl(uri).timeout(const Duration(seconds: 8));
      request.headers
        ..set(HttpHeaders.acceptHeader, 'application/json')
        ..set(HttpHeaders.userAgentHeader, 'NEXUS-RP-Android');
      final response = await request.close().timeout(const Duration(seconds: 8));
      final raw = await response.transform(utf8.decoder).join()
          .timeout(const Duration(seconds: 8));
      if (response.statusCode != HttpStatus.ok) {
        throw HttpException('NEXUS city status returned HTTP ${response.statusCode}.');
      }

      final decoded = jsonDecode(raw);
      if (decoded is! Map) {
        throw const FormatException('The NEXUS city returned an unreadable status.');
      }
      return NexusCityStatus.fromJson(Map<String, dynamic>.from(decoded));
    } on SocketException {
      throw const HttpException('Cannot reach NEXUS Online. Check your connection.');
    } on TimeoutException {
      throw const HttpException('NEXUS Online status check timed out.');
    } finally {
      client.close(force: true);
    }
  }
}
