'use client'

import Link from 'next/link'
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  SettingsIcon,
  useSnackbar,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { fullName, userAccounts } from '@/lib/data'

/**
 * The profile picture in Reply's search bar does nothing; here it opens a modal bottom sheet with
 * the user's three accounts from Reply's data (LocalAccountsDataProvider.allUserAccounts).
 */
export function AccountSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const snackbar = useSnackbar()
  return (
    <BottomSheet open={open} onClose={onClose}>
      <BottomSheetHandle />
      <BottomSheetTitle>Accounts</BottomSheetTitle>
      <BottomSheetContent>
        <List aria-label="Accounts">
          {userAccounts.map((account) => (
            <ListItem key={account.id}>
              <ListItemLeading variant="avatar">
                <Avatar account={account} />
              </ListItemLeading>
              <ListItemHeadline>
                <ListItemAction
                  current={!!account.isCurrentAccount}
                  onClick={() => {
                    onClose()
                    if (!account.isCurrentAccount) {
                      void snackbar.show({ message: `Switching accounts is not part of this demo` })
                    }
                  }}
                >
                  {fullName(account)}
                </ListItemAction>
              </ListItemHeadline>
              <ListItemSupporting>{account.email}</ListItemSupporting>
            </ListItem>
          ))}
        </List>
        <List aria-label="More">
          <ListItem>
            <ListItemLeading>
              <SettingsIcon />
            </ListItemLeading>
            <ListItemHeadline>
              <ListItemAction render={<Link href="/settings/" />} onClick={onClose}>
                Settings
              </ListItemAction>
            </ListItemHeadline>
          </ListItem>
        </List>
      </BottomSheetContent>
    </BottomSheet>
  )
}
