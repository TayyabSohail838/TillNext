export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { runWalletJobs, walletOn } = await import('./lib/wallet.js');
  if (walletOn()) setInterval(() => runWalletJobs().catch((e) => console.error('wallet jobs', e.message)), 30000).unref();
}
