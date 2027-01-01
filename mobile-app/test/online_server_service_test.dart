import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_rp_app/online_server_service.dart';

void main() {
  test('parses the live city player count and configured capacity', () {
    final status = NexusCityStatus.fromJson({
      'ok': true,
      'service': 'nexus-rp-managed-api',
      'onlinePlayers': 7,
      'configuredPlayerLimit': 200,
    });

    expect(status.onlinePlayers, 7);
    expect(status.playerLimit, 200);
  });

  test('rejects an unavailable or malformed status response', () {
    expect(
      () => NexusCityStatus.fromJson({'ok': false}),
      throwsFormatException,
    );
    expect(
      () => NexusCityStatus.fromJson({
        'ok': true,
        'onlinePlayers': -1,
        'configuredPlayerLimit': 0,
      }),
      throwsFormatException,
    );
  });
}
