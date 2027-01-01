import 'package:flutter/material.dart';

import 'account_service.dart';

class NexusAccountScreen extends StatefulWidget {
  const NexusAccountScreen({super.key});

  @override
  State<NexusAccountScreen> createState() => _NexusAccountScreenState();
}

class _NexusAccountScreenState extends State<NexusAccountScreen> {
  final _formKey = GlobalKey<FormState>();
  final _username = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
  final _characterName = TextEditingController();
  final _service = NexusAccountService();

  NexusAccountUser? _user;
  bool _creating = true;
  bool _loading = false;
  bool _restoring = true;
  bool _obscurePassword = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _restore();
  }

  Future<void> _restore() async {
    try {
      final user = await _service.restoreSession();
      if (mounted) setState(() => _user = user);
    } catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _restoring = false);
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final user = _creating
          ? await _service.register(
              username: _username.text.trim(),
              password: _password.text,
            )
          : await _service.login(
              username: _username.text.trim(),
              password: _password.text,
            );
      if (mounted) {
        setState(() {
          _user = user;
          _password.clear();
          _confirmPassword.clear();
        });
      }
    } catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _createCharacter() async {
    if (_characterName.text.trim().length < 2) {
      setState(() => _error = 'Enter a character name with at least 2 characters.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final user = await _service.createCharacter(name: _characterName.text);
      if (mounted) {
        setState(() {
          _user = user;
          _characterName.clear();
        });
      }
    } catch (error) {
      if (mounted) setState(() => _error = error.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _logout() async {
    await _service.logout();
    if (mounted) {
      setState(() {
        _user = null;
        _creating = false;
        _error = null;
      });
    }
  }

  @override
  void dispose() {
    _username.dispose();
    _password.dispose();
    _confirmPassword.dispose();
    _characterName.dispose();
    super.dispose();
  }

  InputDecoration _decoration(String label, IconData icon) => InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon, color: const Color(0xFFC4B5FD)),
        filled: true,
        fillColor: const Color(0xFF171126),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF10091B),
      appBar: AppBar(
        backgroundColor: const Color(0xFF171027),
        title: const Text('NEXUS ACCOUNT'),
      ),
      body: _restoring
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(18),
              children: [
                const Icon(Icons.account_circle_rounded,
                    size: 58, color: Color(0xFFC4B5FD)),
                const SizedBox(height: 8),
                const Text(
                  'YOUR NEXUS ID',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 21,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 1.4,
                  ),
                ),
                const SizedBox(height: 7),
                const Text(
                  'One account for your character and city services.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.white60, height: 1.4),
                ),
                const SizedBox(height: 18),
                if (_user case final user?) ...[
                  _accountCard(user),
                  if (user.character == null) ...[
                    const SizedBox(height: 14),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('CREATE YOUR CHARACTER',
                                style: TextStyle(fontWeight: FontWeight.w900)),
                            const SizedBox(height: 6),
                            const Text(
                              'Choose the name residents will see in NEXUS City. One character is allowed per account at this stage.',
                              style: TextStyle(color: Colors.white60, height: 1.4),
                            ),
                            const SizedBox(height: 14),
                            TextField(
                              controller: _characterName,
                              textCapitalization: TextCapitalization.words,
                              decoration: _decoration('Character name', Icons.badge_outlined),
                            ),
                            const SizedBox(height: 12),
                            SizedBox(
                              width: double.infinity,
                              height: 48,
                              child: FilledButton.icon(
                                onPressed: _loading ? null : _createCharacter,
                                icon: _loading
                                    ? const SizedBox(
                                        width: 18,
                                        height: 18,
                                        child: CircularProgressIndicator(strokeWidth: 2),
                                      )
                                    : const Icon(Icons.person_add_alt_1_rounded),
                                label: const Text('CREATE CHARACTER'),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                  const SizedBox(height: 14),
                  OutlinedButton.icon(
                    onPressed: _loading ? null : _logout,
                    icon: const Icon(Icons.logout_rounded),
                    label: const Text('SIGN OUT'),
                  ),
                ] else ...[
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(value: true, label: Text('Create account')),
                      ButtonSegment(value: false, label: Text('Sign in')),
                    ],
                    selected: {_creating},
                    onSelectionChanged: (value) => setState(() {
                      _creating = value.first;
                      _error = null;
                    }),
                  ),
                  const SizedBox(height: 16),
                  Form(
                    key: _formKey,
                    child: Column(
                      children: [
                        TextFormField(
                          controller: _username,
                          autocorrect: false,
                          textCapitalization: TextCapitalization.none,
                          decoration: _decoration('Username', Icons.alternate_email_rounded),
                          validator: (value) {
                            final text = value?.trim() ?? '';
                            return RegExp(r'^[A-Za-z0-9_]{3,20}$').hasMatch(text)
                                ? null
                                : 'Use 3–20 letters, numbers or underscores';
                          },
                        ),
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _password,
                          obscureText: _obscurePassword,
                          decoration: _decoration('Password', Icons.lock_outline_rounded)
                              .copyWith(
                            suffixIcon: IconButton(
                              onPressed: () => setState(
                                () => _obscurePassword = !_obscurePassword,
                              ),
                              icon: Icon(_obscurePassword
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined),
                            ),
                          ),
                          validator: (value) => (value?.length ?? 0) >= 12 &&
                                  (value?.length ?? 0) <= 72
                              ? null
                              : 'Use 12–72 characters',
                        ),
                        if (_creating) ...[
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _confirmPassword,
                            obscureText: true,
                            decoration: _decoration(
                              'Confirm password',
                              Icons.lock_reset_rounded,
                            ),
                            validator: (value) => value == _password.text
                                ? null
                                : 'Passwords do not match',
                          ),
                        ],
                        if (_error != null) ...[
                          const SizedBox(height: 12),
                          Text(
                            _error!,
                            style: const TextStyle(
                              color: Color(0xFFFF9F9F),
                              height: 1.35,
                            ),
                          ),
                        ],
                        const SizedBox(height: 18),
                        SizedBox(
                          width: double.infinity,
                          height: 52,
                          child: FilledButton.icon(
                            onPressed: _loading ? null : _submit,
                            icon: _loading
                                ? const SizedBox(
                                    width: 18,
                                    height: 18,
                                    child: CircularProgressIndicator(strokeWidth: 2),
                                  )
                                : Icon(_creating
                                    ? Icons.person_add_alt_1_rounded
                                    : Icons.login_rounded),
                            label: Text(_creating
                                ? 'CREATE NEXUS ACCOUNT'
                                : 'SIGN IN'),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Keep your password private. Use a password you do not use elsewhere.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white54, fontSize: 12),
                  ),
                ],
                if (_error != null && _user != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    _error!,
                    style: const TextStyle(color: Color(0xFFFF9F9F)),
                  ),
                ],
                const SizedBox(height: 20),
                const Text(
                  'NEXUS accounts are managed by the NEXUS Cloudflare service. Your password is never displayed in the app.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.white38, fontSize: 11, height: 1.4),
                ),
              ],
            ),
    );
  }

  Widget _accountCard(NexusAccountUser user) {
    final character = user.character;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          children: [
            const CircleAvatar(
              radius: 30,
              backgroundColor: Color(0xFF382354),
              child: Icon(Icons.person_rounded,
                  size: 32, color: Color(0xFFE2D1FF)),
            ),
            const SizedBox(height: 12),
            Text(
              '@${user.username}',
              style: const TextStyle(
                color: Color(0xFFC4B5FD),
                fontSize: 17,
                fontWeight: FontWeight.w900,
              ),
            ),
            const SizedBox(height: 12),
            if (character == null)
              const Text('No character created yet.',
                  style: TextStyle(color: Colors.white60))
            else ...[
              Text(character.name,
                  style: const TextStyle(
                      fontSize: 21, fontWeight: FontWeight.w900)),
              const SizedBox(height: 4),
              Text('LEVEL ${character.level}',
                  style: const TextStyle(color: Color(0xFFC4B5FD))),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _stat('CASH', '${character.cash}'),
                  _stat('BANK', '${character.bank}'),
                  _stat('XP', '${character.xp}'),
                ],
              ),
            ],
            if (user.isMainAdmin || user.isAdmin) ...[
              const SizedBox(height: 10),
              const Chip(label: Text('STAFF ACCOUNT')),
            ],
          ],
        ),
      ),
    );
  }

  Widget _stat(String label, String value) => Column(
        children: [
          Text(label,
              style: const TextStyle(color: Colors.white54, fontSize: 10)),
          const SizedBox(height: 3),
          Text(value,
              style: const TextStyle(fontWeight: FontWeight.w800)),
        ],
      );
}
