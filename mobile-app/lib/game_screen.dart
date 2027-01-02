import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

import 'account_service.dart';
import 'content_pack_service.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({super.key, this.onlineRequested = false, this.initialPanel});

  final bool onlineRequested;
  final String? initialPanel;

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  static const _assetHost = 'appassets.androidplatform.net';

  bool _loaded = false;
  bool _prepared = false;
  int _progress = 0;
  int _webViewGeneration = 0;
  String? _error;
  String? _accessToken;
  String? _installedGameDirectory;
  String? _gameUrl;
  bool _slowLoading = false;
  Timer? _slowLoadingTimer;

  @override
  void initState() {
    super.initState();
    _startSlowLoadingTimer();
    unawaited(_prepareGame());
  }

  void _startSlowLoadingTimer() {
    _slowLoadingTimer?.cancel();
    _slowLoadingTimer = Timer(const Duration(seconds: 12), () {
      if (mounted && !_loaded && _error == null) {
        setState(() => _slowLoading = true);
      }
    });
  }

  Future<void> _prepareGame() async {
    try {
      try {
        _accessToken = await NexusAccountService().readAccessToken();
      } catch (_) {
        // Secure-storage failure must not prevent local offline play.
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
        // An invalid or old optional pack must never replace the APK's game.
      }

      if (downloadedIndex != null) {
        final separator = Platform.pathSeparator;
        final directory = downloadedIndex.substring(
          0,
          downloadedIndex.lastIndexOf(separator),
        );
        _installedGameDirectory = directory;
        _gameUrl = 'https://$_assetHost/nexus-world/index.html';
      } else {
        _installedGameDirectory = null;
        _gameUrl =
            'https://$_assetHost/assets/flutter_assets/assets/game/index.html';
      }

      if (!mounted) return;
      setState(() {
        _prepared = true;
        _error = null;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _error = 'The bundled NEXUS City files could not be prepared: $error';
        _prepared = true;
      });
    }
  }

  InAppWebViewSettings get _webSettings => InAppWebViewSettings(
        javaScriptEnabled: true,
        transparentBackground: false,
        allowFileAccess: false,
        allowFileAccessFromFileURLs: false,
        allowUniversalAccessFromFileURLs: false,
        allowContentAccess: false,
        webViewAssetLoader: WebViewAssetLoader(
          domain: _assetHost,
          pathHandlers: [
            AssetsPathHandler(path: '/assets/'),
            if (_installedGameDirectory != null)
              InternalStoragePathHandler(
                path: '/nexus-world/',
                directory: _installedGameDirectory!,
              ),
          ],
        ),
      );

  bool _isAllowedLocalGameUrl(String value) {
    final uri = Uri.tryParse(value);
    if (uri == null || uri.scheme != 'https' || uri.host != _assetHost) {
      return false;
    }
    if (uri.path.startsWith('/assets/flutter_assets/assets/game/')) {
      return true;
    }
    return _installedGameDirectory != null &&
        uri.path.startsWith('/nexus-world/');
  }

  Future<void> _provideSessionToGame(InAppWebViewController controller) async {
    try {
      final encodedToken = jsonEncode(_accessToken);
      final onlineMode = widget.onlineRequested ? 'true' : 'false';
      final initialPanel = jsonEncode(widget.initialPanel);
      await controller.evaluateJavascript(
        source: 'window.__NEXUS_ONLINE_MODE = $onlineMode; '
            'window.__NEXUS_AUTH_TOKEN = $encodedToken; '
            'window.__NEXUS_INITIAL_PANEL = $initialPanel; '
            'window.dispatchEvent(new Event("nexus-auth-ready"));',
      );
    } catch (_) {
      // The page may be changing; retry after its next successful load.
    }
  }

  Future<void> _reloadGame() async {
    setState(() {
      _loaded = false;
      _slowLoading = false;
      _progress = 0;
      _error = null;
      _webViewGeneration++;
    });
    _startSlowLoadingTimer();
    await _prepareGame();
  }

  @override
  void dispose() {
    _slowLoadingTimer?.cancel();
    super.dispose();
  }

  Widget _buildWebView() {
    final gameUrl = _gameUrl;
    if (gameUrl == null) return const SizedBox.shrink();

    return InAppWebView(
      key: ValueKey('nexus-game-$_webViewGeneration-$gameUrl'),
      initialUrlRequest: URLRequest(url: WebUri(gameUrl)),
      initialSettings: _webSettings,
      onProgressChanged: (controller, progress) {
        if (!mounted) return;
        setState(() {
          _progress = progress;
          // Show the game's own HTML loading screen as soon as it is painted.
          // The outer Flutter cover should not hide stage-by-stage game progress.
          if (progress >= 20) _loaded = true;
        });
      },
      onLoadStop: (controller, url) {
        unawaited(_provideSessionToGame(controller));
        if (mounted) {
          setState(() {
            _loaded = true;
            _slowLoading = false;
            _slowLoadingTimer?.cancel();
            _error = null;
          });
        }
      },
      onReceivedError: (controller, request, error) {
        if (request.isForMainFrame == true && mounted) {
          setState(() => _error = error.description);
        }
      },
      shouldOverrideUrlLoading: (controller, action) async {
        final value = action.request.url?.toString() ?? '';
        return _isAllowedLocalGameUrl(value)
            ? NavigationActionPolicy.ALLOW
            : NavigationActionPolicy.CANCEL;
      },
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF080B12),
        appBar: AppBar(
          title: Text(widget.onlineRequested ? 'NEXUS ONLINE' : 'NEXUS CITY'),
          actions: [
            IconButton(
              tooltip: widget.onlineRequested
                  ? 'Reconnect to NEXUS Online'
                  : 'Restart city preview',
              onPressed: _reloadGame,
              icon: const Icon(Icons.refresh_rounded),
            ),
          ],
        ),
        body: Stack(
          children: [
            if (_prepared && _error == null)
              Positioned.fill(child: _buildWebView()),
            if (!_loaded && _error == null)
              Positioned.fill(
                child: ColoredBox(
                  color: const Color(0xFF080B12),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const CircularProgressIndicator(
                          color: Color(0xFF67E8F9),
                        ),
                        const SizedBox(height: 16),
                        Text(
                          _slowLoading ? 'STARTING NEXUS CITY' : 'BUILDING NEXUS CITY',
                          style: const TextStyle(
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.2,
                          ),
                        ),
                        const SizedBox(height: 7),
                        Text(
                          _slowLoading
                              ? 'The 3D city is still starting. You can retry without reinstalling.'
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
                          const Icon(
                            Icons.error_outline_rounded,
                            color: Color(0xFFFFB4AB),
                            size: 42,
                          ),
                          const SizedBox(height: 12),
                          const Text(
                            'Could not start the city preview',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            _error!,
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: Colors.white60),
                          ),
                          const SizedBox(height: 16),
                          FilledButton.icon(
                            onPressed: _reloadGame,
                            icon: const Icon(Icons.refresh_rounded),
                            label: const Text('TRY AGAIN'),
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
