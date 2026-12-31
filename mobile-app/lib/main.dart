import 'package:flutter/material.dart';

import 'app_update_card.dart';

void main() {
  runApp(const NexusApp());
}

class NexusApp extends StatelessWidget {
  const NexusApp({super.key});

  @override
  Widget build(BuildContext context) {
    const accent = Color(0xFF8B5CF6);
    return MaterialApp(
      title: 'NEXUS RP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(
          seedColor: accent,
          brightness: Brightness.dark,
          surface: const Color(0xFF10111A),
        ),
        scaffoldBackgroundColor: const Color(0xFF090A10),
        useMaterial3: true,
      ),
      home: const NexusShell(),
    );
  }
}

class NexusShell extends StatefulWidget {
  const NexusShell({super.key});

  @override
  State<NexusShell> createState() => _NexusShellState();
}

class _NexusShellState extends State<NexusShell> {
  int _tab = 0;
  String _quality = 'Auto';
  String _frameTarget = 'Auto';
  bool _batterySaver = false;

  static const organisations = <Map<String, String>>[
    {'name': 'NEXUS Government', 'category': 'Government'},
    {'name': 'Department of Justice', 'category': 'Government'},
    {'name': 'Federal Investigation Bureau', 'category': 'Public services'},
    {'name': 'Los Santos Police Department', 'category': 'Public services'},
    {'name': 'Emergency Medical Services', 'category': 'Public services'},
    {'name': 'NEXUS Defence Service', 'category': 'Public services'},
    {'name': 'Mechanic Service', 'category': 'Legal businesses'},
    {'name': 'Taxi Service', 'category': 'Legal businesses'},
    {'name': 'NEXUS News Network', 'category': 'Legal businesses'},
    {'name': 'Real Estate Agency', 'category': 'Legal businesses'},
    {'name': 'Vehicle Dealership', 'category': 'Legal businesses'},
    {'name': 'NEXUS City Bank', 'category': 'Legal businesses'},
    {'name': 'NEXUS Restaurants', 'category': 'Legal businesses'},
    {'name': 'NEXUS Family', 'category': 'Fictional crews'},
    {'name': 'NEXUS Street Crew', 'category': 'Fictional crews'},
    {'name': 'NEXUS Racing Club', 'category': 'Fictional crews'},
    {'name': 'Civilian', 'category': 'Civilian'},
  ];

  @override
  Widget build(BuildContext context) {
    final pages = [
      _homePage(),
      _organisationsPage(),
      _settingsPage(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.blur_on_rounded, color: Color(0xFFA78BFA)),
            SizedBox(width: 9),
            Text('NEXUS RP', style: TextStyle(fontWeight: FontWeight.w800)),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            onPressed: () => _notice('Announcements will appear here.'),
            icon: const Icon(Icons.notifications_none_rounded),
          ),
        ],
      ),
      body: SafeArea(
        child: IndexedStack(index: _tab, children: pages),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (value) => setState(() => _tab = value),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.groups_2_outlined),
            selectedIcon: Icon(Icons.groups_2_rounded),
            label: 'Organisations',
          ),
          NavigationDestination(
            icon: Icon(Icons.tune_rounded),
            label: 'Settings',
          ),
        ],
      ),
    );
  }

  Widget _homePage() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            gradient: const LinearGradient(
              colors: [Color(0xFF33215C), Color(0xFF151A32)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('YOUR CITY. YOUR STORY.',
                  style: TextStyle(
                    color: Color(0xFFD8CCFF),
                    fontSize: 12,
                    letterSpacing: 1.5,
                    fontWeight: FontWeight.w700,
                  )),
              SizedBox(height: 12),
              Text('Welcome to NEXUS RP',
                  style: TextStyle(fontSize: 25, fontWeight: FontWeight.w800)),
              SizedBox(height: 8),
              Text(
                'Your NEXUS companion for the shared PC and mobile community.',
                style: TextStyle(color: Colors.white70, height: 1.4),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const AppUpdateCard(),
        const SizedBox(height: 14),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.sports_esports_rounded,
                        color: Color(0xFFC4B5FD), size: 27),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text('Play NEXUS RP',
                          style: TextStyle(
                              fontSize: 18, fontWeight: FontWeight.w800)),
                    ),
                    Chip(
                      avatar: Icon(Icons.info_outline_rounded, size: 16),
                      label: Text('Not ready'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                const Text(
                  'Mobile remote play is not connected yet. The live FiveM + Qbox game must run on a Windows gaming host and stream to this phone.',
                  style: TextStyle(color: Colors.white70, height: 1.4),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => const RemotePlaySetupPage(),
                      ),
                    ),
                    icon: const Icon(Icons.checklist_rounded),
                    label: const Text('View what is needed to play'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 10),
        const _InfoCard(
          icon: Icons.desktop_windows_rounded,
          title: 'PC edition',
          subtitle:
              'FiveM + Qbox server integration and the PC player experience are still in development.',
          status: 'In development',
        ),
        const SizedBox(height: 10),
        const _InfoCard(
          icon: Icons.phone_android_rounded,
          title: 'Mobile remote play',
          subtitle:
              'The Android app is the companion interface. It does not run GTA V or FiveM locally.',
          status: 'Streaming system not connected',
        ),
        const SizedBox(height: 10),
        const _InfoCard(
          icon: Icons.cloud_outlined,
          title: 'NEXUS services',
          subtitle:
              'Starter API is available for health and public organisation data.',
          status: 'Starter',
        ),
        const SizedBox(height: 18),
        const Text('Quick actions',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        OutlinedButton.icon(
          onPressed: () => setState(() => _tab = 1),
          icon: const Icon(Icons.groups_2_outlined),
          label: const Text('Browse organisations'),
        ),
        OutlinedButton.icon(
          onPressed: () => setState(() => _tab = 2),
          icon: const Icon(Icons.settings_outlined),
          label: const Text('Device preferences'),
        ),
      ],
    );
  }

  Widget _organisationsPage() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        const Text('Organisations',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
        const SizedBox(height: 6),
        const Text(
          'Preview directory. Applications, membership and live ranks are not connected yet.',
          style: TextStyle(color: Colors.white60),
        ),
        const SizedBox(height: 14),
        for (final item in organisations)
          Card(
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: Color(0xFF29213F),
                child: Icon(Icons.account_balance_outlined,
                    color: Color(0xFFC4B5FD)),
              ),
              title: Text(item['name']!),
              subtitle: Text(item['category']!),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => _notice(
                "${item['name']} membership will be connected after backend integration.",
              ),
            ),
          ),
      ],
    );
  }

  Widget _settingsPage() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        const Text('Device preferences',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
        const SizedBox(height: 6),
        const Text(
          'These preferences are saved only while the app is open. They will control stream quality after the remote-play service is integrated. The game itself runs on a Windows gaming host.',
          style: TextStyle(color: Colors.white60, height: 1.4),
        ),
        const SizedBox(height: 18),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Stream quality',
                    style: TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: _quality,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                    labelText: 'Stream profile',
                  ),
                  items: const ['Auto', 'Low', 'Balanced', 'High']
                      .map((item) => DropdownMenuItem(
                            value: item,
                            child: Text(item),
                          ))
                      .toList(),
                  onChanged: (value) {
                    if (value != null) setState(() => _quality = value);
                  },
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  value: _frameTarget,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                    labelText: 'Frame target',
                  ),
                  items: const ['Auto', '30 FPS', '45 FPS', '60 FPS']
                      .map((item) => DropdownMenuItem(
                            value: item,
                            child: Text(item),
                          ))
                      .toList(),
                  onChanged: (value) {
                    if (value != null) setState(() => _frameTarget = value);
                  },
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Battery saver'),
                  subtitle: const Text(
                    'Preference for reducing stream data use and phone power use',
                  ),
                  value: _batterySaver,
                  onChanged: (value) =>
                      setState(() => _batterySaver = value),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        const _InfoCard(
          icon: Icons.memory_rounded,
          title: 'Adaptive stream profiles',
          subtitle:
              'Stream settings are currently a local prototype. They cannot change game or stream quality until a host and streaming service are connected.',
          status: 'Not connected',
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: () {
            setState(() {
              _quality = 'Auto';
              _frameTarget = 'Auto';
              _batterySaver = false;
            });
          },
          icon: const Icon(Icons.restart_alt_rounded),
          label: const Text('Restore defaults'),
        ),
      ],
    );
  }

  void _notice(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}

class RemotePlaySetupPage extends StatelessWidget {
  const RemotePlaySetupPage({super.key});

  @override
  Widget build(BuildContext context) {
    const requirements = [
      (
        Icons.desktop_windows_rounded,
        'Windows gaming host',
        'A Windows PC or hosted gaming machine with a compatible GPU, enough memory and a properly installed GTA V PC copy.',
      ),
      (
        Icons.gamepad_rounded,
        'FiveM + NEXUS server',
        'The official FiveM client must launch on that Windows host and connect to the same NEXUS FXServer + Qbox world used by PC players.',
      ),
      (
        Icons.hub_rounded,
        'Secure session service',
        'NEXUS needs account authentication, a session broker, short-lived pairing and isolated per-player sessions.',
      ),
      (
        Icons.cast_connected_rounded,
        'Streaming and touch controls',
        'The Android app needs a low-latency video/audio receiver, touch-to-game input bridge, reconnect handling and secure transport.',
      ),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Mobile play setup')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Icon(Icons.info_outline_rounded,
              color: Color(0xFFC4B5FD), size: 42),
          const SizedBox(height: 12),
          const Text(
            'Why the game does not start yet',
            style: TextStyle(fontSize: 23, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 8),
          const Text(
            'This APK is currently a companion-app prototype. It cannot run GTA V or FiveM on Android. To play the same live world as PC users, the game must run on a Windows gaming host and be streamed securely to this app.',
            style: TextStyle(color: Colors.white70, height: 1.45),
          ),
          const SizedBox(height: 18),
          for (var i = 0; i < requirements.length; i++)
            Card(
              child: ListTile(
                contentPadding: const EdgeInsets.all(14),
                leading: CircleAvatar(
                  backgroundColor: const Color(0xFF29213F),
                  child: Icon(requirements[i].$1,
                      color: const Color(0xFFC4B5FD)),
                ),
                title: Text(
                  '${i + 1}. ${requirements[i].$2}',
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    requirements[i].$3,
                    style: const TextStyle(
                        color: Colors.white70, height: 1.4),
                  ),
                ),
              ),
            ),
          const SizedBox(height: 10),
          const Text(
            'A normal Linux VPS can host server-side services, but it is not a substitute for the Windows GPU machine that renders and streams the game.',
            style: TextStyle(color: Colors.white60, height: 1.4),
          ),
          const SizedBox(height: 18),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Back to NEXUS RP'),
          ),
        ],
      ),
    );
  }
}

class _InfoCard extends StatelessWidget {
  const _InfoCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.status,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final String status;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CircleAvatar(
              backgroundColor: const Color(0xFF29213F),
              child: Icon(icon, color: const Color(0xFFC4B5FD)),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 4),
                  Text(subtitle,
                      style: const TextStyle(
                          color: Colors.white60, height: 1.35)),
                  const SizedBox(height: 8),
                  Text(status,
                      style: const TextStyle(
                        color: Color(0xFFC4B5FD),
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                      )),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
