import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_rp_app/main.dart';

void main() {
  testWidgets('NEXUS RP home screen loads', (tester) async {
    await tester.pumpWidget(const NexusApp());

    expect(find.text('NEXUS RP'), findsOneWidget);
    expect(find.text('App updates'), findsOneWidget);
    expect(find.text('Play NEXUS RP'), findsOneWidget);
  });
}
