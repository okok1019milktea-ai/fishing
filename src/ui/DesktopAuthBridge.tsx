import { useCallback, useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  type UserCredential,
} from 'firebase/auth';
import { CheckCircle2, LogIn, ShieldCheck, XCircle } from 'lucide-react';
import { auth, googleProvider } from '../services/firebaseClient';

const NONCE_STORAGE_KEY = 'hwf_desktop_auth_nonce';

function resolveNonce(): string {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('desktop_auth');
  if (fromUrl) {
    try {
      sessionStorage.setItem(NONCE_STORAGE_KEY, fromUrl);
    } catch {
      // ignore
    }
    return fromUrl;
  }
  try {
    return sessionStorage.getItem(NONCE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function clearStoredNonce() {
  try {
    sessionStorage.removeItem(NONCE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function sendResultToDesktop(payload: {
  nonce: string;
  idToken?: string | null;
  accessToken?: string | null;
  error?: string;
  code?: string;
}): Promise<boolean> {
  const res = await fetch('/__desktop-auth-complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export function DesktopAuthBridge() {
  const [nonce] = useState(() => resolveNonce());
  const [status, setStatus] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle');
  const [errorText, setErrorText] = useState<string>('');

  const finalizeCredential = useCallback(
    async (userCred: UserCredential) => {
      const cred = GoogleAuthProvider.credentialFromResult(userCred);
      const idToken = cred?.idToken ?? null;
      const accessToken = cred?.accessToken ?? null;

      if (!idToken && !accessToken) {
        const msg = 'Không nhận được Google credential token từ trình duyệt.';
        setStatus('err');
        setErrorText(msg);
        if (nonce) {
          await sendResultToDesktop({ nonce, error: msg, code: 'auth/missing-credential' }).catch(() => {});
        }
        return;
      }

      const ok = await sendResultToDesktop({ nonce, idToken, accessToken });
      clearStoredNonce();
      if (ok) {
        setStatus('ok');
        window.setTimeout(() => {
          try {
            window.close();
          } catch {
            // ignore
          }
        }, 1200);
      } else {
        setStatus('err');
        setErrorText('Không thể gửi token về game (.exe). Hãy bấm đăng nhập lại trong game.');
      }
    },
    [nonce]
  );

  // Handle redirect fallback result if returning from Google in system browser
  useEffect(() => {
    if (!nonce) {
      setStatus('err');
      setErrorText('Thiếu mã phiên đăng nhập. Vui lòng mở lại từ Heavyweight Fishing (.exe).');
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const res = await getRedirectResult(auth);
        if (!cancelled && res) {
          setStatus('busy');
          await finalizeCredential(res);
        }
      } catch (e) {
        if (cancelled) return;
        const code = (e as { code?: string })?.code || 'auth/redirect-failed';
        const msg = e instanceof Error ? e.message : 'Đăng nhập Google thất bại.';
        setStatus('err');
        setErrorText(`${code}: ${msg}`);
        await sendResultToDesktop({ nonce, error: msg, code }).catch(() => {});
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [nonce, finalizeCredential]);

  const handleSignIn = useCallback(async () => {
    if (!nonce) return;
    setStatus('busy');
    setErrorText('');
    try {
      await setPersistence(auth, browserLocalPersistence).catch(() => {});
      const res = await signInWithPopup(auth, googleProvider);
      await finalizeCredential(res);
    } catch (e) {
      const code = (e as { code?: string })?.code || '';
      const msg = e instanceof Error ? e.message : 'Đăng nhập Google thất bại.';

      if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        setStatus('idle');
        return;
      }

      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          const rCode = (redirErr as { code?: string })?.code || 'auth/redirect-failed';
          const rMsg = redirErr instanceof Error ? redirErr.message : 'Redirect thất bại.';
          setStatus('err');
          setErrorText(`${rCode}: ${rMsg}`);
          await sendResultToDesktop({ nonce, error: rMsg, code: rCode }).catch(() => {});
          return;
        }
      }

      setStatus('err');
      setErrorText(code ? `${code}: ${msg}` : msg);
      await sendResultToDesktop({ nonce, error: msg, code: code || 'auth/signin-failed' }).catch(() => {});
    }
  }, [nonce, finalizeCredential]);

  return (
    <div className="min-h-screen w-full bg-[#1C1610] text-[#FFF2D4] flex items-center justify-center p-5">
      <div className="w-full max-w-md rpg-panel rounded-none p-7 border-2 border-[#DFB45E] shadow-2xl">
        <div className="flex items-center gap-2.5 text-[#FFE082] mb-2">
          <ShieldCheck className="w-6 h-6 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Heavyweight Fishing · Windows Auth
          </span>
        </div>

        <h1 className="font-banner-taiji text-3xl font-bold text-[#FFF0C4] leading-tight">
          Đăng nhập Google
        </h1>
        <p className="text-xs text-[#E8D5B5] mt-2 leading-relaxed">
          Xác thực tài khoản Google trên trình duyệt hệ thống để đăng nhập an toàn vào game Windows (.exe). Game không mở trong trình duyệt.
        </p>

        {status === 'ok' ? (
          <div className="mt-6 border-2 border-emerald-400 bg-emerald-950/70 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-emerald-200">
                Đăng nhập thành công!
              </div>
              <p className="text-xs text-emerald-100/90 mt-1">
                Bạn có thể đóng tab trình duyệt này và quay lại Heavyweight Fishing.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <button
              onClick={() => void handleSignIn()}
              disabled={status === 'busy' || !nonce}
              className="hwf-btn rpg-btn-gold w-full min-h-[48px] px-5 py-3 rounded-none inline-flex items-center justify-center gap-2.5 font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-5 h-5" />
              {status === 'busy' ? 'Đang xác thực với Google...' : 'Tiếp tục với Google'}
            </button>

            {status === 'err' && errorText && (
              <div className="border-2 border-red-400 bg-red-950/70 p-3 flex items-start gap-2.5 text-xs text-red-100 break-words">
                <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-red-200">Đăng nhập thất bại</div>
                  <div className="mt-0.5 font-mono text-[11px]">{errorText}</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
