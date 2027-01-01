import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import 'account_service.dart';
import 'content_pack_service.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key, this.onlineRequested = false});

  final bool onlineRequested;

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  late final WebViewController _controller;
  bool _loaded = false;
  int _progress = 0;
  String? _error;
  bool _slowLoading = false;
  String? _accessToken;
  String? _allowedFileRoot;
  Timer? _slowLoadingTimer;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF080B12))
      ..setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (request) {
            final uri = Uri.tryParse(request.url);
            if (uri == null) return NavigationDecision.prevent;
            final root = _allowedFileRoot;
            final localPath = uri.normalizePath().path;
            if (uri.scheme == 'file' && uri.host.isEmpty && root != null &&
                (localPath == root || localPath.startsWith('$root/'))) {
              return NavigationDecision.navigate;
            }
            return NavigationDecision.prevent;
          },
          onProgress: (progress) {
            if (mounted) setState(() => _progress = progress);
          },
          onPageFinished: (_) {
            unawaited(_provideSessionToGame());
            if (mounted) {
              setState(() {
                _loaded = true;
                _slowLoading = false;
                _slowLoadingTimer?.cancel();
                _error = null;
              });
            }
          },
          onWebResourceError: (error) {
            if (error.isForMainFrame ?? true) {
              if (mounted) setState(() => _error = error.description);
            }
          },
        ),
      );
    _slowLoadingTimer = Timer(const Duration(seconds: 12), () {
      if (mounted && !_loaded && _error == null) {
        setState(() => _slowLoading = true);
      }
    });
    unawaited(_loadGame());
  }

  Future<void> _loadGame() async {
    // A secure-storage read failure must not block the offline bundled city.
    try {
      _accessToken = await NexusAccountService().readAccessToken();
    } catch (_) {
      _accessToken = null;
    }

    String? downloadedIndex;
    try {
      final bundleVersion = (await rootBundle.loadString(
        'assets/game/nexus-city-version.txt',
      )).trim();
      final installedVersion = await NexusContentPackService.installedVersion();
      if (bundleVersion.isNotEmpty && installedVersion == bundleVersion) {
        downloadedIndex = await NexusContentPackService.installedIndexPath();
      }
    } catch (_) {
      // An invalid or outdated optional content pack falls back to APK assets.
    }

    try {
      if (downloadedIndex != null) {
        _allowedFileRoot = downloadedIndex.substring(0, downloadedIndex.lastIndexOf('/'));
        await _controller.loadFile(downloadedIndex);
      } else {
        _allowedFileRoot = '/android_asset/flutter_assets/assets/game';
        await _controller.loadFlutterAsset('assets/game/index.html');
      }
    } catch (error) {
      if (mounted) setState(() => _error = 'The bundled game files could not be opened: $error');
    }
  }

  Future<void> _provideSessionToGame() async {
    try {
      final encodedToken = jsonEncode(_accessToken);
      final onlineMode = widget.onlineRequested ? 'true' : 'false';
      await _controller.runJavaScript(
        'window.__NEXUS_ONLINE_MODE = $onlineMode; '
        'window.__NEXUS_AUTH_TOKEN = $encodedToken; '
        'window.dispatchEvent(new Event("nexus-auth-ready"));',
      );
    } catch (_) {
      // The page may be reloading. onPageFinished sends the token again.
    }
  }

  Future<void> _reloadGame() async {
    setState(() {
      _loaded = false;
      _slowLoading = false;
      _progress = 0;
      _error = null;
    });
    _slowLoadingTimer?.cancel();
    _slowLoadingTimer = Timer(const Duration(seconds: 12), () {
      if (mounted && !_loaded && _error == null) {
        setState(() => _slowLoading = true);
      }
    });
    await _loadGame();
  }

  @override
  void dispose() {
    _slowLoadingTimer?.cancel();
    super.dispose();
  }

  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF080B12),
        appBar: AppBar(
          title: Text(widget.onlineRequested ? 'NEXUS ONLINE' : 'NEXUS CITY'),
          actions: [
            IconButton(
              tooltip: widget.onlineRequested ? 'Reconnect to NEXUS Online' : 'Restart city preview',
              onPressed: _reloadGame,
              icon: const Icon(Icons.refresh_rounded),
            ),
          ],
        ),
        body: Stack(
          children: [
            Positioned.fill(child: WebViewWidget(controller: _controller)),
            if (!_loaded && _error == null)
              Positioned.fill(
                child: ColoredBox(
                  color: const Color(0xFF080B12),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const CircularProgressIndicator(color: Color(0xFF67E8F9)),
                        const SizedBox(height: 16),
                        Text(
                          _slowLoading ? 'STARTING NEXUS CITY' : 'BUILDING NEXUS CITY',
                          style: const TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.2),
                        ),
                        const SizedBox(height: 7),
                        Text(
                          _slowLoading
                              ? 'First launch can take longer while this phone prepares the 3D scene.'
                              : 'Loading local game files · $_progress%',
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white60),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            if (_error != null)
              Positioned.fill(
                child: ColoredBox(
                  color: const Color(0xFF080B12),
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.error_outline_rounded, color: Color(0xFFFFB4AB), size: 42),
                          const SizedBox(height: 12),
                          const Text('Could not start the city preview', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                          const SizedBox(height: 8),
                          Text(_error!, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white60)),
                          const SizedBox(height: 16),
                          FilledButton.icon(
                            onPressed: _reloadGame,
                            icon: const Icon(Icons.refresh_rounded),
                            label: const Text('Try again'),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      );
}
