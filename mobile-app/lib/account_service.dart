import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class NexusCharacter {
  const NexusCharacter({
    required this.id,
    required this.name,
    required this.cash,
    required this.bank,
    required this.level,
    required this.xp,
  });

  final String id;
  final String name;
  final int cash;
  final int bank;
  final int level;
  final int xp;

  factory NexusCharacter.fromJson(Map<String, dynamic> json) {
    return NexusCharacter(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      cash: _asInt(json['cash'] ?? json['dollars']),
      bank: _asInt(json['bank']),
      level: _asInt(json['level'], fallback: 1),
      xp: _asInt(json['xp']),
    );
  }
}

class NexusAccountUser {
  const NexusAccountUser({
    required this.id,
    required this.username,
    required this.isAdmin,
    required this.isMainAdmin,
    this.character,
  });

  final String id;
  final String username;
  final bool isAdmin;
  final bool isMainAdmin;
  final NexusCharacter? character;

  factory NexusAccountUser.fromJson(Map<String, dynamic> json) {
    final rawCharacter = json['character'];
    return NexusAccountUser(
      id: json['id']?.toString() ?? '',
      username: json['username']?.toString() ?? '',
      isAdmin: json['isAdmin'] == true,
      isMainAdmin: json['isMainAdmin'] == true,
      character: rawCharacter is Map
          ? NexusCharacter.fromJson(Map<String, dynamic>.from(rawCharacter))
          : null,
    );
  }
}

int _asInt(dynamic value, {int fallback = 0}) {
  if (value is int) return value;
  if (value is num) return value.toInt();
  return int.tryParse(value?.toString() ?? '') ?? fallback;
}

class NexusAccountException implements Exception {
  const NexusAccountException(this.message);
  final String message;
  @override
  String toString() => message;
}

class NexusAccountService {
  static const apiBaseUrl = String.fromEnvironment(
    'NEXUS_API_BASE_URL',
    defaultValue: 'https://nexus-rp-api.christygijo82.workers.dev',
  );
  static const _tokenKey = 'nexus-rp-access-token';
  static const _storage = FlutterSecureStorage();

  static bool get isConfigured => apiBaseUrl.trim().startsWith('https://');

  Uri _uri(String path) {
    final base = apiBaseUrl.endsWith('/') ? apiBaseUrl : '$apiBaseUrl/';
    return Uri.parse(base).resolve(path);
  }

  Future<Map<String, dynamic>> _request(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
    String? token,
  }) async {
    if (!isConfigured) {
      throw const NexusAccountException(
        'The NEXUS account service URL is not configured with HTTPS.',
      );
    }

    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 10)
      ..idleTimeout = const Duration(seconds: 15);
    try {
      final request = await (method == 'POST'
              ? client.postUrl(_uri(path))
              : client.getUrl(_uri(path)))
          .timeout(const Duration(seconds: 12));
      request.headers
        ..set(HttpHeaders.acceptHeader, 'application/json')
        ..set(HttpHeaders.userAgentHeader, 'NEXUS-RP-Android');
      if (body != null) {
        request.headers.contentType = ContentType.json;
        request.write(jsonEncode(body));
      }
      if (token != null) {
        request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $token');
      }

      final response = await request.close().timeout(
        const Duration(seconds: 20),
      );
      final raw = await response.transform(utf8.decoder).join();
      Map<String, dynamic> data;
      try {
        data = Map<String, dynamic>.from(jsonDecode(raw) as Map);
      } catch (_) {
        throw const NexusAccountException(
          'The NEXUS account service returned an unreadable response.',
        );
      }
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw NexusAccountException(
          data['error']?.toString() ??
              data['message']?.toString() ??
              'Account request failed (${response.statusCode}).',
        );
      }
      return data;
    } on SocketException {
      throw const NexusAccountException(
        'Could not reach the NEXUS account service. Check your connection and try again.',
      );
    } on TimeoutException {
      throw const NexusAccountException(
        'The NEXUS account service took too long to respond. Try again.',
      );
    } on HttpException {
      throw const NexusAccountException(
        'The NEXUS account service could not complete the request.',
      );
    } finally {
      client.close(force: true);
    }
  }

  Future<NexusAccountUser> _profile(String token) async {
    final data = await _request('api/me', token: token);
    final userJson = data['user'];
    if (userJson is! Map) {
      throw const NexusAccountException(
        'The NEXUS account service did not return a valid player profile.',
      );
    }
    final user = Map<String, dynamic>.from(userJson);
    user['character'] = data['character'];
    return NexusAccountUser.fromJson(user);
  }

  Future<NexusAccountUser> register({
    required String username,
    required String password,
  }) async {
    final data = await _request(
      'api/auth/register',
      method: 'POST',
      body: {'username': username.trim(), 'password': password},
    );
    final token = data['token']?.toString();
    if (token == null || token.isEmpty) {
      throw const NexusAccountException(
        'The NEXUS account service did not return a valid session.',
      );
    }
    await _storage.write(key: _tokenKey, value: token);
    return _profile(token);
  }

  Future<NexusAccountUser> login({
    required String username,
    required String password,
  }) async {
    final data = await _request(
      'api/auth/login',
      method: 'POST',
      body: {'username': username.trim(), 'password': password},
    );
    final token = data['token']?.toString();
    if (token == null || token.isEmpty) {
      throw const NexusAccountException(
        'The NEXUS account service did not return a valid session.',
      );
    }
    await _storage.write(key: _tokenKey, value: token);
    return _profile(token);
  }

  Future<NexusAccountUser> createCharacter({
    required String name,
  }) async {
    final token = await _storage.read(key: _tokenKey);
    if (token == null || token.isEmpty) {
      throw const NexusAccountException('Please sign in before creating a character.');
    }
    await _request(
      'api/characters',
      method: 'POST',
      body: {'name': name.trim()},
      token: token,
    );
    return _profile(token);
  }

  Future<NexusAccountUser?> restoreSession() async {
    final token = await _storage.read(key: _tokenKey);
    if (token == null || token.isEmpty || !isConfigured) return null;
    try {
      return await _profile(token);
    } on NexusAccountException catch (error) {
      if (error.message.toLowerCase().contains('sign in')) {
        await _storage.delete(key: _tokenKey);
      }
      rethrow;
    }
  }

  Future<String?> readAccessToken() => _storage.read(key: _tokenKey);

  Future<void> logout() => _storage.delete(key: _tokenKey);
}
