import { LoginForm } from './LoginForm'
import { login } from './actions'

export default function LoginPage() {
  return (
    <div className="min-vh-100 d-flex align-items-center bg-body">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-8 col-md-6 col-lg-4">
            <div className="text-center mb-4">
              <h1 className="fw-bold mb-1" style={{ fontSize: '1.75rem' }}>Position Lab</h1>
              <p className="text-secondary mb-0" style={{ fontSize: '0.9rem' }}>Log in to continue</p>
            </div>
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <LoginForm action={login} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
