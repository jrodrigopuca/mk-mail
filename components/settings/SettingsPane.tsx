'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowBackIcon,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardSubhead,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  CircularProgressIndicator,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeadline,
  DialogSupporting,
  Divider,
  IconButton,
  LinearProgressIndicator,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemSupporting,
  Pane,
  RadioButton,
  RadioGroup,
  RadioGroupLabel,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  SelectSupporting,
  Slider,
  SliderLabel,
  Switch,
  Text,
  Tooltip,
  TopAppBar,
  TopAppBarLeading,
  TopAppBarTitle,
  useSnackbar,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { formatTime } from '@/components/compose/ComposeProvider'
import { ScheduleTimeDialog } from '@/components/compose/ScheduleTimeDialog'
import { currentAccount, fullName, userAccounts } from '@/lib/data'
import { CONTRASTS, PALETTES, TEXT_SCALE, type ContrastChoice, type PaletteChoice, type ThemeChoice } from '@/lib/settings'

import { useSettings } from './useSettings'

const CONTRAST_LABEL: Record<ContrastChoice, string> = { system: 'System', standard: 'Standard', medium: 'Medium', high: 'High' }
const PALETTE_LABEL: Record<PaletteChoice, string> = { baseline: 'Baseline (purple)', blue: 'Blue', green: 'Green', orange: 'Orange' }

/** Storage numbers for the demo: 15 GB, 3.2 GB used, of which the cache is 0.4 GB. */
const TOTAL_GB = 15
const percent = new Intl.NumberFormat('en-US', { style: 'percent' })

/**
 * Settings: one centered column of sections (see README, "Settings"). Client component: every
 * control changes stored state, and Appearance changes the whole app at once.
 */
export function SettingsPane() {
  const [settings, update] = useSettings()
  const snackbar = useSnackbar()
  const { appearance: a, notifications: n } = settings
  const [usedGb, setUsedGb] = useState(3.2)
  const [clearing, setClearing] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [editingTime, setEditingTime] = useState<'quietFrom' | 'quietTo' | null>(null)

  const setAppearance = (patch: Partial<typeof a>) => update((s) => ({ ...s, appearance: { ...s.appearance, ...patch } }))
  const setNotifications = (patch: Partial<typeof n>) =>
    update((s) => ({ ...s, notifications: { ...s.notifications, ...patch } }))

  const quietError = n.quietHours && n.quietFrom === n.quietTo
  const accountsError = (n.newMail || n.directMessages) && n.accounts.length === 0

  const clearCache = () => {
    setClearing(true)
    window.setTimeout(() => {
      setClearing(false)
      const freed = usedGb > 2.8 ? 0.4 : 0
      setUsedGb((u) => Math.round((u - freed) * 10) / 10)
      void snackbar.show({ message: freed ? 'Cache cleared, 400 MB freed' : 'The cache was already empty' })
    }, 1200)
  }

  return (
    <Pane
      name="main"
      // matekit's landmark recipe (0.1.1): a named section; the scaffold's only pane is the main.
      render={<section aria-labelledby="settings-title" />}
      role="main"
    >
      <TopAppBar>
        <TopAppBarLeading>
          <Tooltip>
            <IconButton label="Back to Inbox" render={<Link href="/" />}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarLeading>
        <TopAppBarTitle id="settings-title">Settings</TopAppBarTitle>
      </TopAppBar>

      <div className="settings">
        {/* --- Account --- */}
        <section aria-labelledby="settings-account" className="settings-section">
          <Text variant="title-medium" level={2} id="settings-account" className="settings-heading">
            Account
          </Text>
          <Card variant="outlined">
            <CardHeader>
              <Avatar account={currentAccount} />
              <CardHeadline level={3}>{fullName(currentAccount)}</CardHeadline>
              <CardSubhead>{currentAccount.email}</CardSubhead>
            </CardHeader>
            <CardContent>
              <p className="settings-text">Signed in on this device. Two more accounts are linked.</p>
              <CardActions>
                <Button variant="outlined" color="error" onClick={() => setSignOutOpen(true)}>
                  Sign out
                </Button>
              </CardActions>
            </CardContent>
          </Card>
        </section>

        <Divider />

        {/* --- Appearance --- */}
        <section aria-labelledby="settings-appearance" className="settings-section">
          <Text variant="title-medium" level={2} id="settings-appearance" className="settings-heading">
            Appearance
          </Text>
          <RadioGroup value={a.theme} onValueChange={(v) => setAppearance({ theme: v })} name="theme">
            <RadioGroupLabel>Theme</RadioGroupLabel>
            <RadioButton value="system">System default</RadioButton>
            <RadioButton value="light">Light</RadioButton>
            <RadioButton value="dark">Dark</RadioButton>
          </RadioGroup>

          <Select
            variant="outlined"
            name="palette"
            value={a.palette}
            onValueChange={(v) => setAppearance({ palette: v })}
            className="settings-field"
          >
            <SelectLabel>Color palette</SelectLabel>
            <SelectContent>
              {PALETTES.map((p) => (
                <SelectOption key={p} value={p}>
                  {PALETTE_LABEL[p]}
                </SelectOption>
              ))}
            </SelectContent>
            <SelectSupporting>Matekit&apos;s optional palettes, in light and dark.</SelectSupporting>
          </Select>

          <div className="settings-group">
            <span id="contrast-label" className="settings-label">
              Contrast
            </span>
            <ButtonGroup
              variant="connected"
              aria-labelledby="contrast-label"
              selectionMode="single"
              required
              value={a.contrast}
              onValueChange={(v) => setAppearance({ contrast: v ?? 'system' })}
            >
              {CONTRASTS.map((c) => (
                <ButtonGroupItem key={c} value={c}>
                  {CONTRAST_LABEL[c]}
                </ButtonGroupItem>
              ))}
            </ButtonGroup>
            <p className="settings-help">System follows the device&apos;s &ldquo;increase contrast&rdquo; setting.</p>
          </div>
        </section>

        <Divider />

        {/* --- Reading --- */}
        <section aria-labelledby="settings-reading" className="settings-section">
          <Text variant="title-medium" level={2} id="settings-reading" className="settings-heading">
            Reading
          </Text>
          <Slider
            min={TEXT_SCALE.min}
            max={TEXT_SCALE.max}
            step={TEXT_SCALE.step}
            ticks
            value={a.textScale}
            onValueChange={(v) => setAppearance({ textScale: v })}
            format={percent}
          >
            <SliderLabel>Message text size</SliderLabel>
          </Slider>
          <p className="settings-preview thread-item-body" aria-live="polite">
            Preview: Ramiro says the van fits four people and the bags.
          </p>
        </section>

        <Divider />

        {/* --- Notifications --- */}
        <section aria-labelledby="settings-notifications" className="settings-section">
          <Text variant="title-medium" level={2} id="settings-notifications" className="settings-heading">
            Notifications
          </Text>
          <List aria-labelledby="settings-notifications" className="settings-list">
            <ListItem>
              <Switch checked={n.newMail} onChange={(e) => setNotifications({ newMail: e.target.checked })}>
                <ListItemHeadline>New mail</ListItemHeadline>
                <ListItemSupporting>A notification for every email in the inbox</ListItemSupporting>
              </Switch>
            </ListItem>
            <ListItem>
              <Switch checked={n.directMessages} onChange={(e) => setNotifications({ directMessages: e.target.checked })}>
                <ListItemHeadline>Direct messages</ListItemHeadline>
              </Switch>
            </ListItem>
            <ListItem>
              <Switch
                checked={n.mentionsOnly}
                disabled={!n.directMessages}
                onChange={(e) => setNotifications({ mentionsOnly: e.target.checked })}
              >
                <ListItemHeadline>Group chats: mentions only</ListItemHeadline>
                <ListItemSupporting>Only when someone writes your name</ListItemSupporting>
              </Switch>
            </ListItem>
            <ListItem>
              <Switch checked={n.quietHours} onChange={(e) => setNotifications({ quietHours: e.target.checked })}>
                <ListItemHeadline>Do not disturb</ListItemHeadline>
                <ListItemSupporting>Silence notifications every night</ListItemSupporting>
              </Switch>
            </ListItem>
          </List>

          {/* Quiet hours as compact rows that open the time picker: matekit's "Compact rows" recipe
              (0.2.0 docs). Material 3 has no compact TimeInput. */}
          <List aria-label="Quiet hours" className="settings-list">
            {(['quietFrom', 'quietTo'] as const).map((field) => (
              <ListItem key={field}>
                <ListItemHeadline>
                  <ListItemAction aria-haspopup="dialog" disabled={!n.quietHours} onClick={() => setEditingTime(field)}>
                    {field === 'quietFrom' ? 'From' : 'Until'}
                  </ListItemAction>
                </ListItemHeadline>
                <ListItemSupporting>{field === 'quietTo' && quietError ? 'Start and end must be different' : formatTime(n[field])}</ListItemSupporting>
              </ListItem>
            ))}
          </List>
          <ScheduleTimeDialog
            open={editingTime !== null}
            initial={editingTime ? n[editingTime] : '22:00'}
            title={editingTime === 'quietTo' ? 'Quiet hours end' : 'Quiet hours start'}
            onCancel={() => setEditingTime(null)}
            onConfirm={(time) => {
              if (editingTime) setNotifications({ [editingTime]: time })
              setEditingTime(null)
            }}
          />

          <CheckboxGroup error={accountsError}>
            <CheckboxGroupLabel>Accounts that notify</CheckboxGroupLabel>
            {userAccounts.map((acc) => (
              <Checkbox
                key={acc.email}
                name="notify-accounts"
                value={acc.email}
                checked={n.accounts.includes(acc.email)}
                onChange={(e) =>
                  setNotifications({
                    accounts: e.target.checked ? [...n.accounts, acc.email] : n.accounts.filter((x) => x !== acc.email),
                  })
                }
              >
                {acc.email}
              </Checkbox>
            ))}
            <CheckboxGroupSupporting>
              {accountsError ? 'Choose at least one account, or turn notifications off.' : 'Notifications show which account they belong to.'}
            </CheckboxGroupSupporting>
          </CheckboxGroup>
        </section>

        <Divider />

        {/* --- Storage --- */}
        <section aria-labelledby="settings-storage" className="settings-section">
          <Text variant="title-medium" level={2} id="settings-storage" className="settings-heading">
            Storage
          </Text>
          <LinearProgressIndicator label="Storage used" value={usedGb / TOTAL_GB} />
          <p className="settings-text">
            {usedGb} GB of {TOTAL_GB} GB used
          </p>
          <div className="settings-row">
            <Button variant="tonal" onClick={clearCache} disabled={clearing}>
              Clear cache
            </Button>
            {clearing && <CircularProgressIndicator label="Clearing the cache" />}
          </div>
        </section>
      </div>

      <Dialog alert open={signOutOpen} onClose={() => setSignOutOpen(false)}>
        <DialogHeadline>Sign out?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>
          Drafts saved on this device are removed. Your mail stays on the server. (This demo does not really sign out.)
        </DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setSignOutOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="text"
            color="error"
            onClick={() => {
              setSignOutOpen(false)
              void snackbar.show({ message: 'Signed out (demo: nothing changed)' })
            }}
          >
            Sign out
          </Button>
        </DialogActions>
      </Dialog>
    </Pane>
  )
}
