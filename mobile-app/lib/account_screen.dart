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
  final _displayName = TextEditingController();
  final _email = TextEditingController();
  final _identifier = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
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
    if (!NexusAccountService.isConfigured) {
      if (mounted) setState(() => _restoring = false);
      return;
    }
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
    setState(() { _loading = true; _error = null; });
    try {
      final user = _creating
          ? await _service.register(
              username: _username.text.trim(),
              displayName: _displayName.text.trim(),
              email: _email.text.trim(),
              password: _password.text,
            )
          : await _service.login(
              identifier: _identifier.text.trim(),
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

  Future<void> _logout() async {
    await _service.logout();
    if (mounted) {
      setState(() { _user = null; _creating = false; _error = null; });
    }
  }

  @override
  void dispose() {
    _username.dispose();
    _displayName.dispose();
    _email.dispose();
    _identifier.dispose();
    _password.dispose();
    _confirmPassword.dispose();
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
                const Icon(Icons.account_circle_rounded, size: 58, color: Color(0xFFC4B5FD)),
                const SizedBox(height: 8),
                const Text('YOUR NEXUS ID', textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 21, fontWeight: FontWeight.w900, letterSpacing: 1.4)),
                const SizedBox(height: 7),
                const Text('Create one account for your player profile and future city services.',
                    textAlign: TextAlign.center, style: TextStyle(color: Colors.white60, height: 1.4)),
                const SizedBox(height: 18),
                if (_user case final user?) ...[
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        children: [
                          const CircleAvatar(
                            radius: 30,
                            backgroundColor: Color(0xFF382354),
                            child: Icon(Icons.person_rounded, size: 32, color: Color(0xFFE2D1FF)),
                          ),
                          const SizedBox(height: 12),
                          Text(user.displayName, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
                          const SizedBox(height: 3),
                          Text('@\${user.username}', style: const TextStyle(color: Color(0xFFC4B5FD), fontSize: 14)),
                          const SizedBox(height: 8),
                          Text(user.email, style: const TextStyle(color: Colors.white60)),
                          const SizedBox(height: 16),
                          SizedBox(
                            width: double.infinity,
                            child: OutlinedButton.icon(
                              onPressed: _logout,
                              icon: const Icon(Icons.logout_rounded),
                              label: const Text('SIGN OUT'),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ] else ...[
                  if (!NexusAccountService.isConfigured)
                    const Card(
                      color: Color(0xFF2A2116),
                      child: Padding(
                        padding: EdgeInsets.all(14),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(Icons.info_outline_rounded, color: Color(0xFFFFD27A)),
                            SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'Account server setup is still required. Deploy the NEXUS API with PostgreSQL DATABASE_URL and AUTH_TOKEN_SECRET, then set NEXUS_API_BASE_URL in the Android build. The form connects when those are configured.',
                                style: TextStyle(color: Colors.white70, height: 1.4),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(value: true, label: Text('Create account')),
                      ButtonSegment(value: false, label: Text('Sign in')),
                    ],
                    selected: {_creating},
                    onSelectionChanged: (value) => setState(() => _creating = value.first),
                  ),
                  const SizedBox(height: 16),
                  Form(
                    key: _formKey,
                    child: Column(
                      children: [
                        if (_creating) ...[
                          TextFormField(
                            controller: _username,
                            autocorrect: false,
                            textCapitalization: TextCapitalization.none,
                            decoration: _decoration('Username', Icons.alternate_email_rounded),
                            validator: (value) {
                              final text = value?.trim() ?? '';
                              return RegExp(r'^[A-Za-z0-9_]{3,20}$').hasMatch(text)
                                  ? null : 'Use 3–20 letters, numbers or underscores';
                            },
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _displayName,
                            textCapitalization: TextCapitalization.words,
                            decoration: _decoration('Display name', Icons.badge_outlined),
                            validator: (value) {
                              final length = value?.trim().length ?? 0;
                              return length >= 2 && length <= 32 ? null : 'Enter 2–32 characters';
                            },
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _email,
                            keyboardType: TextInputType.emailAddress,
                            autocorrect: false,
                            decoration: _decoration('Email address', Icons.mail_outline_rounded),
                            validator: (value) {
                              final text = value?.trim() ?? '';
                              return RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(text)
                                  ? null : 'Enter a valid email';
                            },
                          ),
                        ] else
                          TextFormField(
                            controller: _identifier,
                            autocorrect: false,
                            decoration: _decoration('Username or email', Icons.person_outline),
                            validator: (value) => (value?.trim().length ?? 0) >= 3
                                ? null : 'Enter your username or email',
                          ),
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _password,
                          obscureText: _obscurePassword,
                          decoration: _decoration('Password', Icons.lock_outline_rounded).copyWith(
                            suffixIcon: IconButton(
                              onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                              icon: Icon(_obscurePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                            ),
                          ),
                          validator: (value) => (value?.length ?? 0) >= 8 ? null : 'Use at least 8 characters',
                        ),
                        if (_creating) ...[
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _confirmPassword,
                            obscureText: true,
                            decoration: _decoration('Confirm password', Icons.lock_reset_rounded),
                            validator: (value) => value == _password.text ? null : 'Passwords do not match',
                          ),
                        ],
                        if (_error != null) ...[
                          const SizedBox(height: 12),
                          Text(_error!, style: const TextStyle(color: Color(0xFFFF9F9F), height: 1.35)),
                        ],
                        const SizedBox(height: 18),
                        SizedBox(
                          width: double.infinity,
                          height: 52,
                          child: FilledButton.icon(
                            onPressed: _loading ? null : _submit,
                            icon: _loading
                                ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                                : Icon(_creating ? Icons.person_add_alt_1_rounded : Icons.login_rounded),
                            label: Text(_creating ? 'CREATE NEXUS ACCOUNT' : 'SIGN IN'),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Use a password you have not used on another website. Do not share it with anyone.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white54, fontSize: 12),
                  ),
                ],
              ],
            ),
    );
  }
}
