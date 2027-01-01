import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import 'online_server_service.dart';

class NexusServerSelectScreen extends StatelessWidget {
  const NexusServerSelectScreen({
    super.key,
    required this.onEnterCity,
    required this.onJoinOnlineCity,
  });

  final VoidCallback onEnterCity;
  final VoidCallback onJoinOnlineCity;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF10091B),
        body: Stack(
          fit: StackFit.expand,
          children: [
            SvgPicture.asset('assets/city_backdrop.svg', fit: BoxFit.cover),
            const DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Color(0xD80D0718), Color(0xCC170C2A), Color(0xF20C0816)],
                ),
              ),
            ),
            SafeArea(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(18, 12, 18, 18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        IconButton(
                          tooltip: 'Back',
                          onPressed: () => Navigator.of(context).pop(),
                          icon: const Icon(Icons.arrow_back_rounded),
                          style: IconButton.styleFrom(
                            backgroundColor: const Color(0x442B1D42),
                            foregroundColor: Colors.white,
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Expanded(
                          child: Text('SELECT CITY', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, letterSpacing: 2)),
                        ),
                        const Text('EN', style: TextStyle(color: Color(0xFFE7CF84), fontWeight: FontWeight.w900, letterSpacing: 1.4)),
                      ],
                    ),
                    const SizedBox(height: 26),
                    const Text('CHOOSE YOUR WORLD', style: TextStyle(color: Color(0xFFE3C66F), fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 2)),
                    const SizedBox(height: 7),
                    const Text('Welcome to NEXUS', style: TextStyle(fontSize: 27, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 7),
                    const Text('Choose a local preview or join NEXUS residents online.', style: TextStyle(color: Colors.white70, height: 1.4)),
                    const SizedBox(height: 20),
                    Expanded(
                      child: ListView(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(17),
                            decoration: BoxDecoration(
                              color: const Color(0xDA24163A),
                              borderRadius: BorderRadius.circular(17),
                              border: Border.all(color: const Color(0xFFFFCF57), width: 1.4),
                              boxShadow: const [BoxShadow(color: Color(0x552B1649), blurRadius: 24, offset: Offset(0, 10))],
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    const Text('# 001', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, letterSpacing: 1.1)),
                                    const SizedBox(width: 9),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
                                      decoration: BoxDecoration(color: const Color(0xFF49315F), borderRadius: BorderRadius.circular(5)),
                                      child: const Text('EN', style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900)),
                                    ),
                                    const Spacer(),
                                    Container(width: 8, height: 8, decoration: const BoxDecoration(color: Color(0xFF75E5A6), shape: BoxShape.circle)),
                                    const SizedBox(width: 7),
                                    const Text('LOCAL', style: TextStyle(color: Color(0xFF8DE9B0), fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 1.2)),
                                  ],
                                ),
                                const SizedBox(height: 15),
                                Container(
                                  width: double.infinity,
                                  height: 132,
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(12),
                                    gradient: const LinearGradient(colors: [Color(0xFF40205F), Color(0xFF191B39), Color(0xFF102B3A)]),
                                  ),
                                  child: Stack(
                                    fit: StackFit.expand,
                                    children: [
                                      ClipRRect(borderRadius: BorderRadius.circular(12), child: Opacity(opacity: .5, child: SvgPicture.asset('assets/city_backdrop.svg', fit: BoxFit.cover))),
                                      Center(child: SvgPicture.asset('assets/nexus_logo.svg', width: 66, height: 66)),
                                      const Positioned(left: 12, bottom: 10, child: Text('NEXUS CITY', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 2))),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 15),
                                const Text('NEXUS CITY · LOCAL PREVIEW', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, letterSpacing: .6)),
                                const SizedBox(height: 5),
                                const Text('Explore the original 3D city, meet its landmarks and try the first civilian-life systems.', style: TextStyle(color: Colors.white70, fontSize: 12, height: 1.45)),
                                const SizedBox(height: 13),
                                Wrap(
                                  spacing: 7,
                                  runSpacing: 7,
                                  children: const [
                                    _ServerTag(label: 'SINGLE PLAYER'),
                                    _ServerTag(label: 'TOUCH CONTROLS'),
                                    _ServerTag(label: 'CITY PREVIEW'),
                                  ],
                                ),
                                const SizedBox(height: 17),
                                SizedBox(
                                  width: double.infinity,
                                  height: 54,
                                  child: FilledButton.icon(
                                    onPressed: onEnterCity,
                                    icon: const Icon(Icons.login_rounded),
                                    label: const Text('ENTER CITY', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.2)),
                                    style: FilledButton.styleFrom(
                                      backgroundColor: const Color(0xFFFFCA3A),
                                      foregroundColor: const Color(0xFF24162A),
                                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 14),
                          _OnlineServerCard(onJoin: onJoinOnlineCity),                        ],
                      ),
                    ),
                    const SizedBox(height: 10),
                    const Center(child: Text('NEXUS RP  ·  EARLY PREVIEW', style: TextStyle(fontSize: 9, color: Colors.white54, letterSpacing: 1.6, fontWeight: FontWeight.w800))),
                  ],
                ),
              ),
            ),
          ],
        ),
      );
}

class _OnlineServerCard extends StatefulWidget {
  const _OnlineServerCard({required this.onJoin});

  final VoidCallback onJoin;

  @override
  State<_OnlineServerCard> createState() => _OnlineServerCardState();
}

class _OnlineServerCardState extends State<_OnlineServerCard> {
  final NexusOnlineService _service = const NexusOnlineService();
  NexusCityStatus? _status;
  String? _error;
  bool _refreshing = false;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    unawaited(_refreshStatus());
    _timer = Timer.periodic(
      const Duration(seconds: 25),
      (_) => unawaited(_refreshStatus(silent: true)),
    );
  }

  Future<void> _refreshStatus({bool silent = false}) async {
    if (_refreshing) return;
    if (mounted) {
      setState(() {
        _refreshing = true;
        if (!silent) _error = null;
      });
    }
    try {
      final status = await _service.fetchStatus();
      if (!mounted) return;
      setState(() {
        _status = status;
        _error = null;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _status = null;
        _error = 'Server status is unavailable. You can still try joining.';
      });
    } finally {
      if (mounted) setState(() => _refreshing = false);
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ready = _status != null;
    return Container(
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: const Color(0x9920162A),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0x887D68B7)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                ready ? Icons.cloud_done_rounded : Icons.cloud_sync_rounded,
                color: ready ? const Color(0xFF8DE9B0) : const Color(0xFFD4B4FF),
              ),
              const SizedBox(width: 11),
              const Expanded(
                child: Text(
                  'NEXUS CITY ONLINE',
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w900, letterSpacing: .8),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                decoration: BoxDecoration(
                  color: ready ? const Color(0x3336B875) : const Color(0x334D4263),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  ready ? 'API ONLINE' : (_refreshing ? 'CHECKING' : 'STATUS UNKNOWN'),
                  style: TextStyle(
                    fontSize: 8,
                    color: ready ? const Color(0xFF8DE9B0) : const Color(0xFFE7CF84),
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 7),
          Text(
            ready
                ? '${_status!.onlinePlayers} residents online · capacity ${_status!.playerLimit}'
                : (_error ?? 'Checking NEXUS Online server…'),
            style: const TextStyle(fontSize: 11, color: Colors.white60, height: 1.4),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: FilledButton.icon(
                  onPressed: widget.onJoin,
                  icon: const Icon(Icons.login_rounded, size: 18),
                  label: const Text('JOIN ONLINE CITY', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: .5)),
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF8E5ADD),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(9)),
                  ),
                ),
              ),
              const SizedBox(width: 6),
              IconButton(
                tooltip: 'Refresh online status',
                onPressed: _refreshing ? null : () => unawaited(_refreshStatus()),
                icon: _refreshing
                    ? const SizedBox(width: 17, height: 17, child: CircularProgressIndicator(strokeWidth: 2))
                    : const Icon(Icons.refresh_rounded),
                color: const Color(0xFFE7D5FF),
              ),
            ],
          ),
          const SizedBox(height: 4),
          const Text(
            'A NEXUS account and character are required. Your local preview remains available offline.',
            style: TextStyle(fontSize: 9, color: Colors.white54, height: 1.4),
          ),
        ],
      ),
    );
  }
}

class NexusStoreScreen extends StatelessWidget {
  const NexusStoreScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF10091B),
        appBar: AppBar(
          backgroundColor: const Color(0xFF171027),
          title: const Text('NEXUS STORE', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.2)),
        ),
        body: ListView(
          padding: const EdgeInsets.all(18),
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: const LinearGradient(colors: [Color(0xFF3A215C), Color(0xFF151B34)]),
                border: Border.all(color: const Color(0x66C8A5FF)),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('THE CITY IS YOURS TO STYLE', style: TextStyle(fontSize: 10, color: Color(0xFFE9D4FF), letterSpacing: 1.7, fontWeight: FontWeight.w900)),
                  SizedBox(height: 9),
                  Text('NEXUS Store', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900)),
                  SizedBox(height: 7),
                  Text('A home for future outfits, vehicle styles and property décor.', style: TextStyle(color: Colors.white70, height: 1.4)),
                ],
              ),
            ),
            const SizedBox(height: 14),
            const _StoreCategory(icon: Icons.checkroom_rounded, title: 'Resident outfits', subtitle: 'Original clothing and character customisation.', status: 'COMING SOON'),
            const _StoreCategory(icon: Icons.directions_car_filled_rounded, title: 'Vehicle styles', subtitle: 'Paint, wheels and visual customisation.', status: 'COMING SOON'),
            const _StoreCategory(icon: Icons.weekend_rounded, title: 'Home décor', subtitle: 'Furniture and personal spaces.', status: 'COMING SOON'),
            const SizedBox(height: 12),
            const Text('Store purchases are not enabled in this preview. No real-money transactions are available.', style: TextStyle(color: Colors.white54, fontSize: 12, height: 1.45)),
          ],
        ),
      );
}

class _ServerTag extends StatelessWidget {
  const _ServerTag({required this.label});
  final String label;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        decoration: BoxDecoration(
          color: const Color(0x553A2756),
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: const Color(0x66C6A5EA)),
        ),
        child: Text(label, style: const TextStyle(fontSize: 8, color: Color(0xFFE0D1F4), fontWeight: FontWeight.w900, letterSpacing: .7)),
      );
}

class _StoreCategory extends StatelessWidget {
  const _StoreCategory({required this.icon, required this.title, required this.subtitle, required this.status});
  final IconData icon;
  final String title;
  final String subtitle;
  final String status;

  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
          color: const Color(0xFF1B1427),
          borderRadius: BorderRadius.circular(13),
          border: Border.all(color: const Color(0x443E3156)),
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(color: const Color(0xFF3A2854), borderRadius: BorderRadius.circular(11)),
              child: Icon(icon, color: const Color(0xFFD7B8FF)),
            ),
            const SizedBox(width: 13),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontWeight: FontWeight.w900)),
                  const SizedBox(height: 4),
                  Text(subtitle, style: const TextStyle(fontSize: 11, color: Colors.white60, height: 1.35)),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Text(status, style: const TextStyle(fontSize: 8, color: Color(0xFFE7CF84), fontWeight: FontWeight.w900, letterSpacing: .5)),
          ],
        ),
      );
}
