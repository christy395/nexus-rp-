import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import 'app_update_card.dart';
import 'remote_play_page.dart';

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
      const RemotePlayPage(),
      _organisationsPage(),
      _settingsPage(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            SvgPicture.asset('assets/nexus_logo.svg', width: 34, height: 34),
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
            icon: Icon(Icons.play_circle_outline_rounded),
            selectedIcon: Icon(Icons.play_circle_fill_rounded),
            label: 'Play',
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
          child: Stack(
            children: [
              Positioned.fill(
                child: Opacity(
                  opacity: 0.34,
                  child: SvgPicture.asset('assets/city_backdrop.svg', fit: BoxFit.cover),
                ),
              ),
              const Column(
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
              Text('NEXUS RP',
                  style: TextStyle(fontSize: 29, fontWeight: FontWeight.w900, letterSpacing: 1.2)),
              SizedBox(height: 5),
              Text('ENTER A LIVING CITY', style: TextStyle(color: Color(0xFF67E8F9), fontSize: 11, letterSpacing: 2, fontWeight: FontWeight.w800)),
              SizedBox(height: 8),
              Text(
                'One connected roleplay world. Join the NEXUS community from your supported device.',
                style: TextStyle(color: Colors.white70, height: 1.4),
              ),
            ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const AppUpdateCard(),
        const SizedBox(height: 14),
        Card(
          clipBehavior: Clip.antiAlias,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(children: [
                  Icon(Icons.download_for_offline_rounded, color: Color(0xFF67E8F9), size: 27),
                  SizedBox(width: 10),
                  Expanded(child: Text('DOWNLOAD & PLAY', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, letterSpacing: 0.5))),
                  Chip(label: Text('Setup guide')),
                ]),
                const SizedBox(height: 8),
                const Text(
                  'Your NEXUS app downloads its own updates and NEXUS-specific files. The PC game and FiveM client are separate requirements and are not bundled inside this app.',
                  style: TextStyle(color: Colors.white70, height: 1.45),
                ),
                const SizedBox(height: 14),
                _DownloadChoice(
                  icon: Icons.phone_android_rounded,
                  title: 'NEXUS RP Mobile App',
                  subtitle: 'App updates, NEXUS interface and game connection settings',
                  tag: 'THIS APP',
                ),
                const SizedBox(height: 9),
                _DownloadChoice(
                  icon: Icons.desktop_windows_rounded,
                  title: 'PC game environment',
                  subtitle: 'A compatible Windows gaming PC with a properly licensed GTA V PC installation and the official FiveM client',
                  tag: 'SEPARATE',
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(builder: (_) => const RemotePlaySetupPage()),
                    ),
                    icon: const Icon(Icons.menu_book_rounded),
                    label: const Text('See download selection & how to play'),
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
          onPressed: () => setState(() => _tab = 2),
          icon: const Icon(Icons.groups_2_outlined),
          label: const Text('Browse organisations'),
        ),
        OutlinedButton.icon(
          onPressed: () => setState(() => _tab = 3),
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

class _DownloadChoice extends StatelessWidget {
  const _DownloadChoice({required this.icon, required this.title, required this.subtitle, required this.tag});
  final IconData icon;
  final String title;
  final String subtitle;
  final String tag;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: const Color(0xFF171A29),
      borderRadius: BorderRadius.circular(15),
      border: Border.all(color: const Color(0xFF34334F)),
    ),
    child: Row(children: [
      CircleAvatar(backgroundColor: const Color(0xFF29213F), child: Icon(icon, color: const Color(0xFF67E8F9))),
      const SizedBox(width: 11),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 4),
        Text(subtitle, style: const TextStyle(color: Colors.white60, height: 1.3, fontSize: 12)),
      ])),
      const SizedBox(width: 6),
      Text(tag, style: const TextStyle(color: Color(0xFFC4B5FD), fontSize: 10, fontWeight: FontWeight.w900)),
    ]),
  );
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
          ClipRRect(
            borderRadius: BorderRadius.circular(18),
            child: SvgPicture.asset('assets/city_backdrop.svg', height: 150, width: double.infinity, fit: BoxFit.cover),
          ),
          const SizedBox(height: 14),
          const Text(
            'NEXUS RP downloads its own app updates and NEXUS game-support files. It does not download or contain GTA V or FiveM. Those are separate PC requirements: the game runs on Windows, and this Android app will receive its live stream once remote play is connected.',
            style: TextStyle(color: Colors.white70, height: 1.45),
          ),
          const SizedBox(height: 18),
          const Text('DOWNLOAD SELECTION', style: TextStyle(fontSize: 13, letterSpacing: 1.4, color: Color(0xFF67E8F9), fontWeight: FontWeight.w900)),
          const SizedBox(height: 8),
          const _DownloadChoice(icon: Icons.phone_android_rounded, title: 'NEXUS RP app files', subtitle: 'Download app updates from the in-app updater when a release is available.', tag: 'NEXUS'),
          const SizedBox(height: 8),
          const _DownloadChoice(icon: Icons.desktop_windows_rounded, title: 'GTA V PC + FiveM', subtitle: 'Separate software that must already be installed on the Windows gaming host. NEXUS does not redistribute either product.', tag: 'PC ONLY'),
          const SizedBox(height: 18),
          const Text('HOW TO PLAY', style: TextStyle(fontSize: 13, letterSpacing: 1.4, color: Color(0xFF67E8F9), fontWeight: FontWeight.w900)),
          const SizedBox(height: 8),
          const _SetupStep(number: '01', title: 'Update NEXUS RP', detail: 'Install the latest NEXUS app update and let its updater verify NEXUS-owned files.'),
          const _SetupStep(number: '02', title: 'Prepare the PC host', detail: 'A Windows gaming PC with GPU acceleration must run the separately licensed PC game and official FiveM client. Follow each product’s official requirements and age rating with a parent or guardian.'),
          const _SetupStep(number: '03', title: 'Connect to NEXUS', detail: 'The PC client connects to the NEXUS FXServer + Qbox world. Mobile streaming and secure pairing still need to be deployed.'),
          const _SetupStep(number: '04', title: 'Pair your phone', detail: 'When the streaming service is ready, sign in to NEXUS, pair your phone securely, then use touch controls or a supported controller.'),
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

class _SetupStep extends StatelessWidget {
  const _SetupStep({required this.number, required this.title, required this.detail});
  final String number;
  final String title;
  final String detail;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Container(width: 38, height: 38, alignment: Alignment.center, decoration: BoxDecoration(color: const Color(0xFF29213F), borderRadius: BorderRadius.circular(12)), child: Text(number, style: const TextStyle(color: Color(0xFF67E8F9), fontWeight: FontWeight.w900))),
      const SizedBox(width: 11),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 3),
        Text(detail, style: const TextStyle(color: Colors.white60, height: 1.35)),
      ])),
    ]),
  );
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
