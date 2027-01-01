import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_rp_app/main.dart';

void main() {
  testWidgets('NEXUS RP launcher shows primary city actions', (tester) async {
    await tester.pumpWidget(const NexusApp());
    await tester.pumpAndSettle();

    expect(find.text('NEXUS RP'), findsOneWidget);
    expect(find.text('NEXUS CITY'), findsNWidgets(2));
    expect(find.text('PLAY'), findsOneWidget);
    expect(find.text('STORE'), findsOneWidget);
    expect(find.text('LOCAL PREVIEW  ·  SINGLE PLAYER'), findsOneWidget);
  });

  testWidgets('PLAY opens the city selection screen', (tester) async {
    await tester.pumpWidget(const NexusApp());
    await tester.pumpAndSettle();

    await tester.tap(find.text('PLAY'));
    await tester.pumpAndSettle();

    expect(find.text('SELECT CITY'), findsOneWidget);
    expect(find.text('NEXUS CITY · LOCAL PREVIEW'), findsOneWidget);
    expect(find.text('ENTER CITY'), findsOneWidget);
    expect(find.text('ONLINE ROLEPLAY SERVERS'), findsOneWidget);
  });

  testWidgets('settings keeps the app update controls available', (tester) async {
    await tester.pumpWidget(const NexusApp());
    await tester.pumpAndSettle();

    await tester.tap(find.byTooltip('Settings').first);
    await tester.pumpAndSettle();

    expect(find.text('App updates'), findsOneWidget);
    expect(find.text('Device & game settings'), findsOneWidget);
  });
}
