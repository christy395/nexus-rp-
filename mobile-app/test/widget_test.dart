import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_rp_app/app_update_card.dart';
import 'package:nexus_rp_app/main.dart';

void main() {
  test('preview releases are compared with the installed Android build number', () {
    expect(
      AppUpdateService.newerVersionLabel(
        tag: 'mobile-preview-36',
        installedVersion: '0.3.0',
        installedBuildNumber: '3',
      ),
      'Preview 36',
    );
    expect(
      AppUpdateService.newerVersionLabel(
        tag: 'mobile-preview-3',
        installedVersion: '0.3.0',
        installedBuildNumber: '3',
      ),
      isNull,
    );
  });

  test('stable releases are compared with the installed app version', () {
    expect(
      AppUpdateService.newerVersionLabel(
        tag: 'mobile-v0.4.0',
        installedVersion: '0.3.0',
        installedBuildNumber: '36',
      ),
      '0.4.0',
    );
    expect(
      AppUpdateService.newerVersionLabel(
        tag: 'mobile-v0.2.9',
        installedVersion: '0.3.0',
        installedBuildNumber: '36',
      ),
      isNull,
    );
  });

  testWidgets('NEXUS RP launcher shows primary city actions', (tester) async {
    await tester.pumpWidget(const NexusApp(enableStartupUpdateCheck: false));
    await tester.pumpAndSettle();

    expect(find.text('NEXUS RP'), findsOneWidget);
    expect(find.text('NEXUS CITY'), findsNWidgets(2));
    expect(find.text('PLAY'), findsOneWidget);
    expect(find.text('STORE'), findsOneWidget);
    expect(find.text('LOCAL PREVIEW  ·  SINGLE PLAYER'), findsOneWidget);
  });

  testWidgets('PLAY opens the city selection screen', (tester) async {
    await tester.pumpWidget(const NexusApp(enableStartupUpdateCheck: false));
    await tester.pumpAndSettle();

    await tester.tap(find.text('PLAY'));
    await tester.pumpAndSettle();

    expect(find.text('SELECT CITY'), findsOneWidget);
    expect(find.text('NEXUS CITY · LOCAL PREVIEW'), findsOneWidget);
    expect(find.text('ENTER CITY'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('NEXUS CITY ONLINE'),
      250,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('NEXUS CITY ONLINE'), findsOneWidget);
    expect(find.text('JOIN ONLINE CITY'), findsOneWidget);
  });

  testWidgets('settings keeps the app update controls available', (tester) async {
    await tester.pumpWidget(const NexusApp(enableStartupUpdateCheck: false));
    await tester.pumpAndSettle();

    await tester.tap(find.byTooltip('Settings').first);
    await tester.pump();

    expect(find.text('App updates'), findsOneWidget);
    expect(find.text('Device & game settings'), findsOneWidget);
  });
}
