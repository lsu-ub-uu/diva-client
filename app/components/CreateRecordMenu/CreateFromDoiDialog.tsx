import { Fieldset } from '@/components/Input/Fieldset';
import { Input } from '@/components/Input/Input';
import { useRef } from 'react';
import { href, useFetcher } from 'react-router';
import { Dialog } from '../ConfirmDialog/Dialog';

export const CreateFromDoiDialog = () => {
  const ref = useRef<HTMLDialogElement>(null);
  const fetcher = useFetcher();

  return (
    <Dialog ref={ref} id='create-from-doi-dialog'>
      <fetcher.Form method='GET' action={href('/validatedoi')}>
        <Fieldset label='DOI' errorMessage={fetcher.data?.alert?.summary}>
          <Input name='doi' placeholder='10.xxxx/example' />
        </Fieldset>
        <button type='submit'>Submit</button>
      </fetcher.Form>
    </Dialog>
  );
};
