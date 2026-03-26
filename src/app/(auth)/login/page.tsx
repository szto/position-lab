import { LoginForm } from './LoginForm'
import { login } from './actions'

export default function LoginPage() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-sm-8 col-md-6 col-lg-4">
          <h1 className="mb-2 text-center fw-bold">Position Lab</h1>
          <p className="text-center text-secondary mb-4">Log in to continue</p>
          <div className="card">
            <div className="card-body">
              <LoginForm action={login} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
