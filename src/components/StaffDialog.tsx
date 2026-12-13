import { useEffect } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import Modal from './Modal';

/** Staff sign-in. Accounts are created by the owner in the Cognito console, so there is no sign-up form. */
export default function StaffDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Staff sign in">
      <div className="d-body">
        <div className="d-head">
          <h2>Staff sign in</h2>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <Authenticator hideSignUp>
          {({ user }) => (
            <Done
              name={user?.signInDetails?.loginId ?? ''}
              onDone={() => {
                onDone();
                onClose();
              }}
            />
          )}
        </Authenticator>
      </div>
    </Modal>
  );
}

function Done({ name, onDone }: { name: string; onDone: () => void }) {
  useEffect(() => {
    onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <p className="msg">Signed in{name ? ` as ${name}` : ''}.</p>;
}
