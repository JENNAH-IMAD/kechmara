import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
// @ts-ignore
import { zodResolver } from '@hookform/resolvers/zod'
import { PageLayout } from '@/components/layout'
import { Button, Card, Input } from '@/components/ui'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/store/auth.store'
import { useCartStore } from '@/store/cart.store'
import toast from 'react-hot-toast'

type Mode = 'login' | 'register' | 'forgot'

const loginSchema = z.object({
  email:    z.string().email('Valid email required'),
  password: z.string().min(6, 'Minimum 6 characters'),
})

const registerSchema = z.object({
  firstName:       z.string().min(2, 'First name required'),
  lastName:        z.string().min(2, 'Last name required'),
  email:           z.string().email('Valid email required'),
  password:        z.string().min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a digit')
    .regex(/[!@#$%^&*]/, 'Must contain a special character'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

const forgotSchema = z.object({ email: z.string().email('Valid email required') })

type LoginForm    = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>
type ForgotForm   = z.infer<typeof forgotSchema>

export function AuthPage() {
  const [mode, setMode]       = useState<Mode>('login')
  const [loading, setLoading] = useState(false)
  const navigate              = useNavigate()
  const { setAuth }           = useAuthStore()
  const { fetchCart }         = useCartStore()

  const schema = mode === 'register' ? registerSchema : mode === 'forgot' ? forgotSchema : loginSchema

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
  })

  const handleAuth = async (values: unknown) => {
    setLoading(true)
    try {
      if (mode === 'login') {
        const v = values as LoginForm
        const { data } = await authService.login({ email: v.email, password: v.password })
        const auth = data.data
        setAuth(auth.user, auth.accessToken, auth.refreshToken)
        await fetchCart()
        toast.success(`Welcome back, ${auth.user.firstName}!`)
        navigate(auth.user.role === 'Admin' ? '/dashboard' : '/')
      } else if (mode === 'register') {
        const v = values as RegisterForm
        const { data } = await authService.register({
          firstName: v.firstName,
          lastName:  v.lastName,
          email:     v.email,
          password:  v.password,
        })
        const auth = data.data
        setAuth(auth.user, auth.accessToken, auth.refreshToken)
        await fetchCart()
        toast.success('Account created! Welcome to Kechmara 🏰')
        navigate('/')
      } else {
        const v = values as ForgotForm
        await authService.forgotPassword(v.email)
        toast.success('If that email exists, a reset link has been sent.')
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (next: Mode) => { setMode(next); reset() }

  return (
    <PageLayout>
      <div className="max-w-md mx-auto py-12">
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-3 mb-5">
            <img src="/logo_s.png" alt="Kechmara" width={52} height={52} className="object-contain"
              style={{ filter: 'drop-shadow(0 4px 12px rgba(232,80,42,0.45))' }}
            />
            <div className="flex flex-col leading-none">
              <span className="font-display font-semibold tracking-widest uppercase text-2xl" style={{ letterSpacing: '0.12em' }}>KECHMARA</span>
              <span className="text-sm font-semibold tracking-[0.3em] text-primary">KM</span>
            </div>
          </div>
          <h1 className="font-display text-4xl font-light tracking-tight text-center">
            {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h1>
          <p className="text-content-muted text-sm mt-2 text-center">
            {mode === 'login' ? 'Sign in to your Kechmara account' : mode === 'register' ? 'Join the Kechmara community' : 'Enter your email to reset your password'}
          </p>
        </div>

        <Card noHover>
          <form onSubmit={handleSubmit(handleAuth)} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <Input label="First Name" placeholder="John"
                  error={(errors as Record<string, { message?: string }>).firstName?.message}
                  {...register('firstName')}
                />
                <Input label="Last Name" placeholder="Doe"
                  error={(errors as Record<string, { message?: string }>).lastName?.message}
                  {...register('lastName')}
                />
              </div>
            )}

            <Input label="Email Address" type="email" placeholder="john@email.com"
              error={(errors as Record<string, { message?: string }>).email?.message}
              leftIcon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>}
              {...register('email')}
            />

            {mode !== 'forgot' && (
              <Input label="Password" type="password" placeholder="••••••••"
                error={(errors as Record<string, { message?: string }>).password?.message}
                leftIcon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>}
                {...register('password')}
              />
            )}

            {mode === 'register' && (
              <Input label="Confirm Password" type="password" placeholder="••••••••"
                error={(errors as Record<string, { message?: string }>).confirmPassword?.message}
                leftIcon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>}
                {...register('confirmPassword')}
              />
            )}

            {mode === 'login' && (
              <div className="text-right -mt-2">
                <button type="button" onClick={() => switchMode('forgot')} className="text-sm text-primary-light hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <Button full size="lg" loading={loading} type="submit"
              iconRight={!loading && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
            >
              {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
            </Button>
          </form>

          <p className="text-center text-sm text-content-muted mt-6">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => switchMode('register')} className="text-primary-light font-medium hover:underline">Sign up</button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => switchMode('login')} className="text-primary-light font-medium hover:underline">Sign in</button>
              </>
            )}
          </p>
        </Card>
      </div>
    </PageLayout>
  )
}
