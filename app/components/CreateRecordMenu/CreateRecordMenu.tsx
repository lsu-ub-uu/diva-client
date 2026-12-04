/*
 * Copyright 2024 Uppsala University Library
 *
 * This file is part of DiVA Client.
 *
 *     DiVA Client is free software: you can redistribute it and/or modify
 *     it under the terms of the GNU General Public License as published by
 *     the Free Software Foundation, either version 3 of the License, or
 *     (at your option) any later version.
 *
 *     DiVA Client is distributed in the hope that it will be useful,
 *     but WITHOUT ANY WARRANTY; without even the implied warranty of
 *     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *     GNU General Public License for more details.
 *
 *     You should have received a copy of the GNU General Public License
 */

import type { Option } from '@/components';
import { useConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { CreateIcon, DoiIcon } from '@/icons/icons';
import { ActionBar } from '@/routes/record/ActionBar/ActionBar';
import { ActionBarButton } from '@/routes/record/ActionBar/ActionBarButton';
import { useTranslation } from 'react-i18next';
import { Link, useFetcher, useNavigate } from 'react-router';
import { Menu, useMenu } from '../Menu/Menu';
import { MenuItem } from '../Menu/MenuItem';
import { CreateFromDoiDialog } from './CreateFromDoiDialog';

interface CreateRecordMenuProps {
  recordType?: string;
  validationTypes: Option[] | null;
  recordTypeTextId: string;
}

export const CreateRecordMenu = ({
  recordType,
  validationTypes,
  recordTypeTextId,
}: CreateRecordMenuProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { menuProps, triggerProps } = useMenu();
  const { showConfirmDialog, confirmDialogRef } = useConfirmDialog();
  const fetcher = useFetcher();

  if (validationTypes === null || validationTypes.length === 0) {
    return null;
  }

  const buttonText = t('divaClient_createText', {
    type: t(recordTypeTextId).toLowerCase(),
  });

  const openDoiDialog = () => {
    showConfirmDialog(() => undefined);
  };

  const doiButton =
    recordType === 'diva-output' ? (
      /*       <ActionBarButton icon={<DoiIcon />} onAction={openDoiDialog}>
        {t('divaClient_createFromDoiText')}
      </ActionBarButton> */

      <button
        type='button'
        command='show-modal'
        commandfor='create-from-doi-dialog'
      >
        Open dialog
      </button>
    ) : null;

  const createAction =
    validationTypes.length === 1 ? (
      <ActionBarButton
        icon={<CreateIcon />}
        as={Link}
        to={`create?validationType=${validationTypes[0].value}`}
      >
        {buttonText}
      </ActionBarButton>
    ) : (
      <>
        <ActionBarButton icon={<CreateIcon />} {...triggerProps}>
          {buttonText}
        </ActionBarButton>
        <Menu {...menuProps} useFilter title={'Välj valideringstyp'}>
          {validationTypes.map((option) => (
            <MenuItem key={option.value} text={t(option.label)}>
              <Link to={`create?validationType=${option.value}`}>
                {t(option.label)}
              </Link>
            </MenuItem>
          ))}
        </Menu>
      </>
    );

  return (
    <>
      <ActionBar>
        {doiButton}
        {createAction}
      </ActionBar>
      <CreateFromDoiDialog />
    </>
  );
};

/* actions={
  <>
    <fetcher.Form method='GET'>
      <Button variant='secondary' value='cancel' type='submit'>
        {t('divaClient_cancelText')}
      </Button>
      <Button
        variant='primary'
        value='confirm'
        type='submit'
        onClick={navigateFromDoi}
      >
        {t('divaClient_createFromDoiText')}
      </Button>
    </fetcher.Form>
  </>
} */
