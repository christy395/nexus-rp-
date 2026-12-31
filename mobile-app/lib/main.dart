import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import 'app_update_card.dart';
import 'game_screen.dart';

void main() => runApp(const NexusApp());

class NexusApp extends StatelessWidget {
  const NexusApp({super.key});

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
    final pages = [_homePage(), _organisationsPage(), _settingsPage()];
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            SvgPicture.asset('assets/nexus_logo.svg', width: 34, height: 34),
            const SizedBox(width: 9),
            const Text('NEXUS RP', style: TextStyle(fontWeight: FontWeight.w800)),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Announcements',
            onPressed: () => _notice('Announcements will appear here when online services are connected.'),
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
          NavigationDestination(icon: Icon(Icons.groups_2_outlined), selectedIcon: Icon(Icons.groups_2_rounded), label: 'Organisations'),
          NavigationDestination(icon: Icon(Icons.tune_rounded), label: 'Settings'),
        ],
      ),
    );
  }

  Widget _homePage() => ListView(
        padding: const EdgeInsets.all(18),
        children: [
          Container(
            padding: const EdgeInsets.all(22),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: const LinearGradient(
                colors: [Color(0xFF33215C), Color(0xFF151A32), Color(0xFF102B3A)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              border: Border.all(color: const Color(0xFF51427D)),
            ),
            child: Stack(
              children: [
                Positioned.fill(
                  child: Opacity(
                    opacity: 0.28,
                    child: SvgPicture.asset('assets/city_backdrop.svg', fit: BoxFit.cover),
                  ),
                ),
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('YOUR CITY. YOUR STORY.', style: TextStyle(color: Color(0xFFD8CCFF), fontSize: 12, letterSpacing: 1.5, fontWeight: FontWeight.w800)),
                    SizedBox(height: 12),
                    Text('Build your life in NEXUS City', style: TextStyle(fontSize: 25, height: 1.12, fontWeight: FontWeight.w900)),
                    SizedBox(height: 8),
                    Text('Explore an original 3D city, discover civilian careers and make your own local story.', style: TextStyle(color: Colors.white70, height: 1.45)),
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
                  const Row(
                    children: [
                      Icon(Icons.videogame_asset_rounded, color: Color(0xFF67E8F9), size: 28),
                      SizedBox(width: 10),
                      Expanded(child: Text('NEXUS CITY · 3D PREVIEW', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w900, letterSpacing: 0.35))),
                      Chip(label: Text('Playable')),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text('The original 3D city preview is bundled inside this Android app. It runs locally on your phone; online multiplayer and shared accounts are future work.', style: TextStyle(color: Colors.white70, height: 1.45)),
                  const SizedBox(height: 14),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: _openGame,
                      icon: const Icon(Icons.play_arrow_rounded),
                      label: const Text('Play NEXUS RP'),
                    ),
                  ),
                  const SizedBox(height: 7),
                  const Text('Single-player local prototype · Touch controls · Adaptive resolution', style: TextStyle(color: Colors.white54, fontSize: 11)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.location_city_rounded,
            title: 'Original NEXUS City',
            subtitle: 'Generated roads, buildings, community spaces, service points and a third-person resident.',
            status: 'In APK',
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.work_outline_rounded,
            title: 'Civilian city life',
            subtitle: 'Career samples, homes, business directory, community circles and city events.',
            status: 'Local demo',
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.cloud_outlined,
            title: 'Online world',
            subtitle: 'Accounts, shared multiplayer, live organisations and server-backed progression are not connected yet.',
            status: 'In development',
          ),
          const SizedBox(height: 18),
          const Text('Quick actions', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          OutlinedButton.icon(
            onPressed: () => setState(() => _tab = 1),
            icon: const Icon(Icons.groups_2_outlined),
            label: const Text('Browse organisations'),
          ),
          OutlinedButton.icon(
            onPressed: () => setState(() => _tab = 2),
            icon: const Icon(Icons.settings_outlined),
            label: const Text('Device and game notes'),
          ),
        ],
      );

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
                onTap: () => _notice('\${item['name']} is a directory preview. Online applications will be added with the community service.'),
              ),
            ),
        ],
      );

  Widget _settingsPage() => ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Text('Device & game notes', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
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
            icon: Icons.desktop_windows_rounded,
            title: 'PC controls',
            subtitle: 'The browser prototype supports WASD or arrow keys, pointer drag, E to interact and Space to jump.',
            status: 'Prototype',
          ),
          const SizedBox(height: 10),
          const _InfoCard(
            icon: Icons.speed_rounded,
            title: 'Performance overlay',
            subtitle: 'The PC prototype shows FPS, frame time, draw calls and render scale with F3. Android profiling still needs real-device measurements.',
            status: 'Developer tool',
          ),
          const SizedBox(height: 16),
          const Text('This build is a playable local prototype, not the finished online RP world. No zero-lag or player-capacity promise is made until device and server tests are completed.', style: TextStyle(color: Colors.white54, height: 1.45)),
        ],
      );

  void _openGame() {
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const GameScreen()));
  }

  void _notice(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }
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
