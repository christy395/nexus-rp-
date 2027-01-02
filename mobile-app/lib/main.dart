import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import 'app_update_card.dart';
import 'account_screen.dart';
import 'account_service.dart';
import 'content_pack_card.dart';
import 'game_screen.dart';
import 'launcher_screens.dart';

void main() => runApp(const NexusApp());

class NexusApp extends StatelessWidget {
  const NexusApp({super.key, this.enableStartupUpdateCheck = true});

  final bool enableStartupUpdateCheck;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NEXUS RP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF8B5CF6),
          brightness: Brightness.dark,
          surface: const Color(0xFF10111A),
        ),
        scaffoldBackgroundColor: const Color(0xFF090A10),
        useMaterial3: true,
      ),
      home: NexusShell(enableStartupUpdateCheck: enableStartupUpdateCheck),
    );
  }
}

class NexusShell extends StatefulWidget {
  const NexusShell({super.key, this.enableStartupUpdateCheck = true});

  final bool enableStartupUpdateCheck;

  @override
  State<NexusShell> createState() => _NexusShellState();
}

class _NexusShellState extends State<NexusShell> {
  int _tab = 0;

  @override
  void initState() {
    super.initState();
    if (widget.enableStartupUpdateCheck) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        _checkForUpdateOnLaunch();
      });
    }
  }

  Future<void> _checkForUpdateOnLaunch() async {
    try {
      final release = await AppUpdateService.checkForUpdate();
      if (!mounted || release == null) return;
      await showDialog<void>(
        context: context,
        builder: (dialogContext) => AlertDialog(
          title: const Text('NEXUS RP update available'),
          content: Text(
            'Version ${release.version} is ready. Open Settings to download and verify the update.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(dialogContext).pop(),
              child: const Text('LATER'),
            ),
            FilledButton(
              onPressed: () {
                Navigator.of(dialogContext).pop();
                if (mounted) setState(() => _tab = 2);
              },
              child: const Text('OPEN UPDATES'),
            ),
          ],
        ),
      );
    } catch (_) {
      // Keep offline launches quiet. The Settings updater shows a retryable error.
    }
  }

  static const organisations = <Map<String, String>>[
    {'name': 'NEXUS City Hall', 'category': 'Public services'},
    {'name': 'Community Services', 'category': 'Public services'},
    {'name': 'Emergency Medical Services', 'category': 'Public services'},
    {'name': 'Fire & Safety Education', 'category': 'Public services'},
    {'name': 'City Maintenance', 'category': 'Public services'},
    {'name': 'Public Transport', 'category': 'Transport'},
    {'name': 'Taxi & Mobility', 'category': 'Transport'},
    {'name': 'NEXUS News Network', 'category': 'Community'},
    {'name': 'Real Estate Agency', 'category': 'Businesses'},
    {'name': 'Vehicle Dealership', 'category': 'Businesses'},
    {'name': 'NEXUS City Bank', 'category': 'Businesses'},
    {'name': 'NEXUS Restaurants', 'category': 'Businesses'},
    {'name': 'NEXUS Campus', 'category': 'Education'},
    {'name': 'Community Clubs', 'category': 'Community'},
    {'name': 'Events & Recreation', 'category': 'Community'},
  ];

  @override
  Widget build(BuildContext context) {
    if (_tab == 0) {
      return Scaffold(
        backgroundColor: const Color(0xFF10091B),
        body: SafeArea(child: _homePage()),
      );
    }

    final pages = [_homePage(), _organisationsPage(), _settingsPage()];
    return Scaffold(
      backgroundColor: const Color(0xFF10091B),
      appBar: AppBar(
        backgroundColor: const Color(0xFF171027),
        title: Row(
          children: [
            SvgPicture.asset('assets/nexus_logo.svg', width: 34, height: 34),
            const SizedBox(width: 9),
            const Text('NEXUS RP', style: TextStyle(fontWeight: FontWeight.w800, letterSpacing: 1.1)),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Announcements',
            onPressed: () => _notice('NEXUS announcements will appear here when community services are connected.'),
            icon: const Icon(Icons.notifications_none_rounded),
          ),
        ],
      ),
      body: SafeArea(child: IndexedStack(index: _tab, children: pages)),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (value) => setState(() => _tab = value),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.groups_2_outlined), selectedIcon: Icon(Icons.groups_2_rounded), label: 'Community'),
          NavigationDestination(icon: Icon(Icons.tune_rounded), label: 'Settings'),
        ],
      ),
    );
  }

  Widget _homePage() => LayoutBuilder(
        builder: (context, constraints) {
          final compact = constraints.maxHeight < 560;
          return Stack(
            fit: StackFit.expand,
            children: [
              SvgPicture.asset('assets/city_backdrop.svg', fit: BoxFit.cover),
              const DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Color(0xC910071B),
                      Color(0x55200D39),
                      Color(0x9910081B),
                      Color(0xF010081A),
                    ],
                    stops: [0, .34, .68, 1],
                  ),
                ),
              ),
              Padding(
                padding: EdgeInsets.fromLTRB(16, compact ? 8 : 14, 16, compact ? 8 : 14),
                child: Column(
                  children: [
                    Row(
                      children: [
                        SvgPicture.asset('assets/nexus_logo.svg', width: 42, height: 42),
                        const SizedBox(width: 10),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('NEXUS RP', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: 1.5)),
                              SizedBox(height: 2),
                              Text('CITY ROLEPLAY', style: TextStyle(fontSize: 9, color: Color(0xFFD2B9FF), letterSpacing: 2.2, fontWeight: FontWeight.w800)),
                            ],
                          ),
                        ),
                        _LauncherIconButton(
                          icon: Icons.groups_2_outlined,
                          label: 'Community',
                          onPressed: () => setState(() => _tab = 1),
                        ),
                        const SizedBox(width: 7),
                        _LauncherIconButton(
                          icon: Icons.settings_outlined,
                          label: 'Settings',
                          onPressed: () => setState(() => _tab = 2),
                        ),
                      ],
                    ),
                    Expanded(
                      child: Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            if (!compact) ...[
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                decoration: BoxDecoration(
                                  color: const Color(0x55271943),
                                  borderRadius: BorderRadius.circular(30),
                                  border: Border.all(color: const Color(0x66C5A4FF)),
                                ),
                                child: const Text(
                                  'ONE CITY  ·  YOUR STORY',
                                  style: TextStyle(fontSize: 9, color: Color(0xFFE8D9FF), letterSpacing: 2.1, fontWeight: FontWeight.w800),
                                ),
                              ),
                              const SizedBox(height: 16),
                            ],
                            SvgPicture.asset('assets/nexus_logo.svg', width: compact ? 70 : 104, height: compact ? 70 : 104),
                            SizedBox(height: compact ? 4 : 10),
                            Text(
                              'NEXUS CITY',
                              textAlign: TextAlign.center,
                              style: TextStyle(fontSize: compact ? 32 : 42, height: 1, fontWeight: FontWeight.w900, letterSpacing: compact ? 2.5 : 4.5, shadows: const [Shadow(color: Color(0xAA000000), blurRadius: 22, offset: Offset(0, 4))]),
                            ),
                            const SizedBox(height: 9),
                            Text(
                              'YOUR CITY. YOUR STORY.',
                              style: TextStyle(fontSize: compact ? 9 : 11, color: const Color(0xFFE2D4FF), letterSpacing: 3.0, fontWeight: FontWeight.w700),
                            ),
                            if (!compact) ...[
                              const SizedBox(height: 12),
                              const Text(
                                'Build a life in an original open-world city.',
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 13, color: Colors.white70, height: 1.4),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    Row(
                      children: [
                        Expanded(
                          child: SizedBox(
                            height: compact ? 54 : 62,
                            child: FilledButton.icon(
                              onPressed: _openServerSelect,
                              icon: const Icon(Icons.play_arrow_rounded, size: 25),
                              label: const Text('PLAY', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: 1.4)),
                              style: FilledButton.styleFrom(
                                backgroundColor: const Color(0xFFFFCA3A),
                                foregroundColor: const Color(0xFF24162A),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                elevation: 8,
                                shadowColor: const Color(0x884E2D11),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: SizedBox(
                            height: compact ? 54 : 62,
                            child: FilledButton.icon(
                              onPressed: _openStore,
                              icon: const Icon(Icons.shopping_bag_outlined, size: 21),
                              label: const Text('STORE', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: 1.4)),
                              style: FilledButton.styleFrom(
                                backgroundColor: const Color(0xFFB76AF0),
                                foregroundColor: const Color(0xFF24122F),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                elevation: 8,
                                shadowColor: const Color(0x884E2D77),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 11),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 10),
                      decoration: BoxDecoration(
                        color: const Color(0xB3110C20),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0x55D7B7FF)),
                      ),
                      child: Row(
                        children: [
                          Container(width: 8, height: 8, decoration: const BoxDecoration(color: Color(0xFF73E6A8), shape: BoxShape.circle)),
                          const SizedBox(width: 9),
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('NEXUS CITY', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w900, letterSpacing: 1.1)),
                                SizedBox(height: 2),
                                Text('LOCAL PREVIEW  ·  SINGLE PLAYER', style: TextStyle(fontSize: 8, color: Colors.white60, letterSpacing: 1.0)),
                              ],
                            ),
                          ),
                          const Text('ANDROID', style: TextStyle(fontSize: 9, color: Color(0xFFE8CB73), fontWeight: FontWeight.w900, letterSpacing: 1.2)),
                        ],
                      ),
                    ),
                    SizedBox(height: compact ? 8 : 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        _LauncherTextButton(icon: Icons.person_outline_rounded, label: 'ACCOUNT', onPressed: _openAccount),
                        _LauncherTextButton(icon: Icons.groups_2_outlined, label: 'COMMUNITY', onPressed: () => setState(() => _tab = 1)),
                        _LauncherTextButton(icon: Icons.system_update_alt_rounded, label: 'UPDATES', onPressed: () => setState(() => _tab = 2)),
                        _LauncherTextButton(icon: Icons.tune_rounded, label: 'SETTINGS', onPressed: () => setState(() => _tab = 2)),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      );

  void _openServerSelect() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => NexusServerSelectScreen(
          onEnterCity: () {
            Navigator.of(context).pop();
            _openGame();
          },
          onJoinOnlineCity: () {
            _joinOnlineCity();
          },
        ),
      ),
    );
  }

  Future<void> _joinOnlineCity() async {
    final account = NexusAccountService();
    try {
      final token = await account.readAccessToken();
      if (!mounted) return;
      if (token == null || token.isEmpty) {
        _notice('Sign in and create a character to join NEXUS Online.');
        _openAccount();
        return;
      }

      final user = await account.restoreSession();
      if (!mounted) return;
      if (user == null || user.character == null) {
        _notice('Create your NEXUS character before joining the online city.');
        _openAccount();
        return;
      }

      Navigator.of(context).pop();
      _openGame(onlineRequested: true);
    } catch (error) {
      if (!mounted) return;
      _notice('Could not verify your NEXUS account: $error');
    }
  }

  void _openStore() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => const GameScreen(initialPanel: 'style'),
      ),
    );
  }

  Widget _organisationsPage() => ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Text('Organisations', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
          const SizedBox(height: 6),
          const Text('A preview directory of NEXUS public services, civilian businesses and community groups. Live applications and ranks are not connected yet.', style: TextStyle(color: Colors.white60, height: 1.4)),
          const SizedBox(height: 14),
          for (final item in organisations)
            Card(
              child: ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFF29213F),
                  child: Icon(Icons.account_balance_outlined, color: Color(0xFFC4B5FD)),
                ),
                title: Text(item['name']!),
                subtitle: Text(item['category']!),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () => _notice('${item['name']} is a directory preview. Online applications will be added with the community service.'),
              ),
            ),
        ],
      );

  Widget _settingsPage() => ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Text('Device & game settings', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
          const SizedBox(height: 8),
          const Text('Keep your client updated and tune the city preview for your device.', style: TextStyle(color: Colors.white60, height: 1.4)),
          const SizedBox(height: 14),
          const AppUpdateCard(),
          const SizedBox(height: 14),
          const NexusContentPackCard(),
          const SizedBox(height: 14),
          const _InfoCard(
            icon: Icons.auto_awesome_rounded,
            title: 'Adaptive graphics',
            subtitle: 'The 3D preview adjusts render resolution when performance stays low or high for a period of time.',
            status: 'Automatic',
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.touch_app_rounded,
            title: 'Android controls',
            subtitle: 'Use the left virtual joystick to move, drag the right side to look, and tap Interact or Jump.',
            status: 'Touch',
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.speed_rounded,
            title: 'Performance overlay',
            subtitle: 'The PC prototype shows FPS, frame time, draw calls and render scale with F3. Android profiling still needs real-device measurements.',
            status: 'Developer tool',
          ),
          const SizedBox(height: 16),
          const Text('Online mode supports live character presence and movement sync. Larger roleplay systems and player capacity still need real-device and server-load testing.', style: TextStyle(color: Colors.white54, height: 1.45)),
        ],
      );

  void _openAccount() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => const NexusAccountScreen()),
    );
  }

  void _openGame({bool onlineRequested = false}) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => GameScreen(onlineRequested: onlineRequested),
      ),
    );
  }

    void _notice(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }
}


class _LauncherIconButton extends StatelessWidget {
  const _LauncherIconButton({required this.icon, required this.label, required this.onPressed});
  final IconData icon;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => IconButton(
        tooltip: label,
        onPressed: onPressed,
        icon: Icon(icon, size: 21),
        style: IconButton.styleFrom(
          foregroundColor: Colors.white,
          backgroundColor: const Color(0x55311E4D),
          side: const BorderSide(color: Color(0x66D4B6F5)),
          fixedSize: const Size(42, 42),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
      );
}

class _LauncherTextButton extends StatelessWidget {
  const _LauncherTextButton({required this.icon, required this.label, required this.onPressed});
  final IconData icon;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => TextButton.icon(
        onPressed: onPressed,
        icon: Icon(icon, size: 15, color: const Color(0xFFD8BFFF)),
        label: Text(label, style: const TextStyle(fontSize: 8, fontWeight: FontWeight.w900, color: Colors.white70, letterSpacing: 1)),
        style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5)),
      );
}

class _InfoCard extends StatelessWidget {
  const _InfoCard({required this.icon, required this.title, required this.subtitle, required this.status});

  final IconData icon;
  final String title;
  final String subtitle;
  final String status;

  @override
  Widget build(BuildContext context) => Card(
        child: Padding(
          padding: const EdgeInsets.all(15),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(
                backgroundColor: const Color(0xFF29213F),
                child: Icon(icon, color: const Color(0xFF67E8F9)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 5),
                    Text(subtitle, style: const TextStyle(color: Colors.white60, height: 1.35)),
                    const SizedBox(height: 8),
                    Text(status.toUpperCase(), style: const TextStyle(color: Color(0xFFC4B5FD), fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 0.6)),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
}
