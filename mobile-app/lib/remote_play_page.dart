import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

/// Shows the real readiness reported by the NEXUS API.
/// Configure with --dart-define=NEXUS_API_BASE_URL=https://your-api.example
class RemotePlayPage extends StatefulWidget {
  const RemotePlayPage({super.key});

  @override
  State<RemotePlayPage> createState() => _RemotePlayPageState();
}

class _RemotePlayPageState extends State<RemotePlayPage> {
  static const _apiBaseUrl =
      String.fromEnvironment('NEXUS_API_BASE_URL', defaultValue: '');

  bool _loading = false;
  String? _error;
  Map<String, dynamic>? _status;

  @override
  void initState() {
    super.initState();
    _refreshStatus();
  }

  Future<void> _refreshStatus() async {
    if (_apiBaseUrl.trim().isEmpty) {
      setState(() {
        _loading = false;
        _error = 'NEXUS_API_BASE_URL is not configured in this build.';
        _status = null;
      });
      return;
    }

    final base = _apiBaseUrl.trim().replaceFirst(RegExp(r'/+$'), '');
    final uri = Uri.tryParse('$base/v1/remote-play/status');
    if (uri == null ||
        !uri.hasAuthority ||
        (uri.scheme != 'https' &&
            !(uri.scheme == 'http' &&
                (uri.host == 'localhost' || uri.host == '10.0.2.2')))) {
      setState(() {
        _loading = false;
        _error = 'The NEXUS API address must use HTTPS.';
        _status = null;
      });
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final response = await http
          .get(uri, headers: const {'accept': 'application/json'})
          .timeout(const Duration(seconds: 8));
      if (response.statusCode != 200) {
        throw Exception('NEXUS API returned HTTP ${response.statusCode}.');
      }
      final decoded = jsonDecode(response.body);
      if (decoded is! Map<String, dynamic>) {
        throw const FormatException('Invalid remote-play status response.');
      }
      if (!mounted) return;
      setState(() {
        _status = decoded;
        _loading = false;
        _error = null;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = 'Could not reach NEXUS services: $error';
        _status = null;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final ready = _status?['ready'] == true;
    final blockers = (_status?['blockers'] as List<dynamic>? ?? const [])
        .whereType<String>()
        .toList();

    return RefreshIndicator(
      onRefresh: _refreshStatus,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(18),
        children: [
          Container(
            height: 170,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: const LinearGradient(
                colors: [Color(0xFF33215C), Color(0xFF111827)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Stack(
              children: [
                const Positioned(
                  right: 18,
                  bottom: 8,
                  child: Icon(Icons.sports_esports_rounded,
                      size: 105, color: Color(0x3367E8F9)),
                ),
                Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: const [
                      Text('NEXUS RP',
                          style: TextStyle(
                              color: Color(0xFF67E8F9),
                              letterSpacing: 2,
                              fontWeight: FontWeight.w900)),
                      SizedBox(height: 8),
                      Text('PLAY THE SHARED WORLD',
                          style: TextStyle(
                              fontSize: 21, fontWeight: FontWeight.w900)),
                      SizedBox(height: 5),
                      Text('PC FiveM + Qbox world · Android remote play',
                          style: TextStyle(color: Colors.white70)),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Expanded(
                        child: Text('REMOTE PLAY STATUS',
                            style: TextStyle(
                                fontWeight: FontWeight.w900,
                                letterSpacing: 1.1)),
                      ),
                      IconButton(
                        tooltip: 'Refresh status',
                        onPressed: _loading ? null : _refreshStatus,
                        icon: const Icon(Icons.refresh_rounded),
                      ),
                    ],
                  ),
                  if (_loading) ...[
                    const LinearProgressIndicator(),
                    const SizedBox(height: 12),
                    const Text('Checking NEXUS services…',
                        style: TextStyle(color: Colors.white70)),
                  ] else if (_error != null) ...[
                    const _StatusLine(
                      icon: Icons.cloud_off_rounded,
                      title: 'Service not connected',
                      detail: 'Set the API URL and make sure the NEXUS API is online.',
                      color: Color(0xFFFBBF24),
                    ),
                    const SizedBox(height: 8),
                    Text(_error!,
                        style: const TextStyle(
                            color: Colors.white60, fontSize: 12)),
                  ] else ...[
                    _StatusLine(
                      icon: ready
                          ? Icons.check_circle_rounded
                          : Icons.hourglass_bottom_rounded,
                      title: ready ? 'Ready for a session' : 'Not ready yet',
                      detail: (_status?['message'] as String?) ??
                          'The API has not reported a playable session.',
                      color: ready
                          ? const Color(0xFF34D399)
                          : const Color(0xFFFBBF24),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Stage: ${_status?['phase'] ?? 'unknown'}',
                      style: const TextStyle(color: Colors.white54),
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 14),
          const Text('WHAT CONNECTS',
              style: TextStyle(
                  color: Color(0xFF67E8F9),
                  letterSpacing: 1.2,
                  fontWeight: FontWeight.w900)),
          const SizedBox(height: 8),
          const _RequirementTile(
            icon: Icons.desktop_windows_rounded,
            title: 'Windows game host',
            detail:
                'The game session runs on a GPU-equipped Windows host, not inside the Android phone.',
          ),
          const _RequirementTile(
            icon: Icons.public_rounded,
            title: 'One shared FiveM + Qbox world',
            detail:
                'Mobile and PC players join the same NEXUS server, characters and live world.',
          ),
          const _RequirementTile(
            icon: Icons.cast_connected_rounded,
            title: 'Secure remote-play stream',
            detail:
                'Video, audio and touch/controller input need an authenticated low-latency connection.',
          ),
          if (blockers.isNotEmpty) ...[
            const SizedBox(height: 14),
            const Text('REMAINING SERVER REQUIREMENTS',
                style: TextStyle(
                    color: Color(0xFF67E8F9),
                    letterSpacing: 1.1,
                    fontWeight: FontWeight.w900)),
            const SizedBox(height: 8),
            for (final blocker in blockers)
              ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Icons.radio_button_unchecked_rounded,
                    color: Color(0xFFFBBF24)),
                title: Text(blocker,
                    style: const TextStyle(color: Colors.white70)),
              ),
          ],
          const SizedBox(height: 12),
          const Text(
            'The Play screen reports live backend readiness. It will not pretend a session is running until the Windows host, session broker and stream transport are actually deployed.',
            style: TextStyle(color: Colors.white54, height: 1.4),
          ),
        ],
      ),
    );
  }
}

class _StatusLine extends StatelessWidget {
  const _StatusLine({
    required this.icon,
    required this.title,
    required this.detail,
    required this.color,
  });

  final IconData icon;
  final String title;
  final String detail;
  final Color color;

  @override
  Widget build(BuildContext context) => Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 27),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style: TextStyle(
                        color: color, fontWeight: FontWeight.w900)),
                const SizedBox(height: 4),
                Text(detail,
                    style: const TextStyle(
                        color: Colors.white70, height: 1.35)),
              ],
            ),
          ),
        ],
      );
}

class _RequirementTile extends StatelessWidget {
  const _RequirementTile({
    required this.icon,
    required this.title,
    required this.detail,
  });

  final IconData icon;
  final String title;
  final String detail;

  @override
  Widget build(BuildContext context) => Card(
        child: ListTile(
          leading: CircleAvatar(
            backgroundColor: const Color(0xFF29213F),
            child: Icon(icon, color: const Color(0xFFC4B5FD)),
          ),
          title: Text(title,
              style: const TextStyle(fontWeight: FontWeight.w800)),
          subtitle: Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(detail,
                style: const TextStyle(
                    color: Colors.white60, height: 1.35)),
          ),
        ),
      );
}
