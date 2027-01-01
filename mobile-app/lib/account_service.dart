import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class NexusAccountUser {
  const NexusAccountUser({
    required this.id,
    required this.username,
    required this.displayName,
    required this.email,
  });

  final String id;
  final String username;
  final String displayName;
  final String email;

  factory NexusAccountUser.fromJson(Map<String, dynamic> json) {
    return NexusAccountUser(
      id: json['id']?.toString() ?? '',
      username: json['username']?.toString() ?? '',
      displayName: json['displayName']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
    );
  }
}

class NexusAccountException implements Exception {
  const NexusAccountException(this.message);
  final String message;
  @override
  String toString() => message;
}

class NexusAccountService {
  static const apiBaseUrl = String.fromEnvironment('NEXUS_API_BASE_URL');
  static const _tokenKey = 'nexus-rp-access-token';
  static const _storage = FlutterSecureStorage();

  static bool get isConfigured => apiBaseUrl.trim().isNotEmpty;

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
        'The account server is not connected to this APK yet. Set NEXUS_API_BASE_URL in the Android build and deploy the NEXUS API first.',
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
          'The account server returned an unreadable response.',
        );
      }
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw NexusAccountException(
          data['message']?.toString() ??
              'Account request failed (\${response.statusCode}).',
        );
      }
      return data;
    } on SocketException {
      throw const NexusAccountException(
        'Could not reach the NEXUS account server. Check your connection and try again.',
      );
    } on TimeoutException {
      throw const NexusAccountException(
        'The NEXUS account server took too long to respond. Try again.',
      );
    } on HttpException {
      throw const NexusAccountException(
        'The NEXUS account server could not complete the request.',
      );
    } finally {
      client.close(force: true);
    }
  }

  Future<NexusAccountUser> register({
    required String username,
    required String displayName,
    required String email,
    required String password,
  }) async {
    final data = await _request(
      'v1/auth/register',
      method: 'POST',
      body: {
        'username': username,
        'displayName': displayName,
        'email': email,
        'password': password,
      },
    );
    final token = data['token']?.toString();
    final userJson = data['user'];
    if (token == null || userJson is! Map) {
      throw const NexusAccountException(
        'The account server did not return a valid session.',
      );
    }
    await _storage.write(key: _tokenKey, value: token);
    return NexusAccountUser.fromJson(Map<String, dynamic>.from(userJson));
  }

  Future<NexusAccountUser> login({
    required String identifier,
    required String password,
  }) async {
    final data = await _request(
      'v1/auth/login',
      method: 'POST',
      body: {'identifier': identifier, 'password': password},
    );
    final token = data['token']?.toString();
    final userJson = data['user'];
    if (token == null || userJson is! Map) {
      throw const NexusAccountException(
        'The account server did not return a valid session.',
      );
    }
    await _storage.write(key: _tokenKey, value: token);
    return NexusAccountUser.fromJson(Map<String, dynamic>.from(userJson));
  }

  Future<NexusAccountUser?> restoreSession() async {
    final token = await _storage.read(key: _tokenKey);
    if (token == null || token.isEmpty || !isConfigured) return null;
    try {
      final data = await _request('v1/auth/me', token: token);
      final userJson = data['user'];
      if (userJson is! Map) return null;
      return NexusAccountUser.fromJson(Map<String, dynamic>.from(userJson));
    } on NexusAccountException catch (error) {
      if (error.message.contains('session') ||
          error.message.contains('Sign in') ||
          error.message.contains('account no longer exists')) {
        await _storage.delete(key: _tokenKey);
      }
      rethrow;
    }
  }

  Future<void> logout() => _storage.delete(key: _tokenKey);
}
