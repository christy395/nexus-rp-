import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_rp_app/main.dart';

void main() {
  testWidgets('NEXUS RP launcher shows app updates and Play navigation',
      (tester) async {
    await tester.pumpWidget(const NexusApp());

    expect(find.text('NEXUS RP'), findsWidgets);
    expect(find.text('App updates'), findsOneWidget);
    expect(find.text('DOWNLOAD & PLAY'), findsOneWidget);
    expect(find.text('Play'), findsOneWidget);
  });

  testWidgets('Play tab opens the remote-play readiness screen',
      (tester) async {
    await tester.pumpWidget(const NexusApp());
    await tester.tap(find.text('Play').last);
    await tester.pump();

    expect(find.text('REMOTE PLAY STATUS'), findsOneWidget);
    expect(find.text('WHAT CONNECTS'), findsOneWidget);
  });
}
