import { SignupForm } from './SignupForm'
import { signup } from './actions'

export default function SignupPage() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-sm-8 col-md-6 col-lg-4">
          <h1 className="mb-4 text-center">Sign up</h1>
          <div className="card">
            <div className="card-body">
              <SignupForm action={signup} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
