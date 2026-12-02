'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  ArrowBackIcon,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeadline,
  DialogSupporting,
  IconButton,
  InfoIcon,
  List,
  ListItem,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  ListItemTrailing,
  Menu,
  MenuContent,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  MoreVertIcon,
  Pane,
  RadioButton,
  RadioGroup,
  RadioGroupLabel,
  RadioGroupSupporting,
  RichTooltip,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
  Switch,
  Tooltip,
  TopAppBar,
  TopAppBarLeading,
  TopAppBarTitle,
  useSnackbar,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { fullName } from '@/lib/data'
import { groupHref, type Group, type NotifyLevel } from '@/lib/groups'

import { useMembership } from './membership'

/**
 * The group's supporting pane: about, members (each with a menu: Message, Mute ›) and the user's
 * settings for the group (notifications, mute, leave). Next to the posts from 840 px; on a phone it
 * is the pane the "Details" button navigates to (its own URL, /groups/<id>/about/), as the
 * PaneScaffold shows one pane at a time below 840 (ADR-0030).
 */
export function GroupDetailsPane({ group, isCurrent }: { group: Group; isCurrent: boolean }) {
  const router = useRouter()
  const snackbar = useSnackbar()
  const [joined, setJoined] = useMembership()
  const [notify, setNotify] = useState<NotifyLevel>(group.notify)
  const [muted, setMuted] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const isMember = joined.has(group.id)

  return (
    <Pane
      name="supporting"
      render={<section aria-labelledby="group-details-title" />}
      role={isCurrent ? 'main' : undefined}
    >
      <TopAppBar>
        {/* Back to the posts: only with one pane (app.css hides it from 840 px). */}
        <TopAppBarLeading className="detail-back">
          <Tooltip>
            <IconButton label={`Back to ${group.name}`} render={<Link href={groupHref(group.id)} />}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarLeading>
        <TopAppBarTitle level={2} id="group-details-title">
          About this group
        </TopAppBarTitle>
      </TopAppBar>

      <div className="group-details">
        <p className="settings-text">{group.about}</p>

        <section aria-labelledby="members-title" className="settings-section">
          <h3 id="members-title" className="settings-heading">
            Members · {group.members.length}
          </h3>
          <List aria-labelledby="members-title" className="settings-list">
            {group.members.map((m) => (
              <ListItem key={m.id}>
                <ListItemLeading variant="avatar">
                  <Avatar account={m} />
                </ListItemLeading>
                <ListItemHeadline>{m.isCurrentAccount ? `${fullName(m)} (you)` : fullName(m)}</ListItemHeadline>
                <ListItemSupporting>{m.email}</ListItemSupporting>
                {!m.isCurrentAccount && (
                  <ListItemTrailing>
                    <Menu>
                      <MenuTrigger>
                        <Tooltip>
                          <IconButton label={`Options for ${fullName(m)}`}>
                            <MoreVertIcon />
                          </IconButton>
                        </Tooltip>
                      </MenuTrigger>
                      <MenuContent>
                        <MenuItem onSelect={() => router.push('/messages/')}>Message</MenuItem>
                        <MenuSub>
                          <MenuSubTrigger>Mute</MenuSubTrigger>
                          <MenuSubContent>
                            {['For 1 hour', 'For 8 hours', 'Until tomorrow'].map((d) => (
                              <MenuItem key={d} onSelect={() => void snackbar.show({ message: `${m.firstName} muted ${d.toLowerCase()}` })}>
                                {d}
                              </MenuItem>
                            ))}
                          </MenuSubContent>
                        </MenuSub>
                      </MenuContent>
                    </Menu>
                  </ListItemTrailing>
                )}
              </ListItem>
            ))}
          </List>
        </section>

        {isMember ? (
          <section aria-labelledby="group-settings-title" className="settings-section">
            <h3 id="group-settings-title" className="settings-heading">
              Your settings
            </h3>
            <div className="radio-with-help">
              <RadioGroup value={notify} onValueChange={(v) => setNotify(v as NotifyLevel)} name={`notify-${group.id}`} disabled={muted}>
                <RadioGroupLabel>Notifications</RadioGroupLabel>
                <RadioButton value="all">Every post</RadioButton>
                <RadioButton value="highlights">Highlights</RadioButton>
                <RadioButton value="none">Off</RadioButton>
                <RadioGroupSupporting>
                  {muted ? 'Muted: no notifications until you turn mute off.' : 'Applies to this group only.'}
                </RadioGroupSupporting>
              </RadioGroup>
              <RichTooltip>
                <RichTooltipTrigger>
                  <IconButton label="What are highlights?">
                    <InfoIcon />
                  </IconButton>
                </RichTooltipTrigger>
                <RichTooltipContent>
                  <RichTooltipSubhead>Highlights</RichTooltipSubhead>
                  <RichTooltipSupporting>
                    Posts that mention you, new events and the first post of the day. Everything else waits in the group.
                  </RichTooltipSupporting>
                </RichTooltipContent>
              </RichTooltip>
            </div>
            <List aria-label="Mute" className="settings-list">
              <ListItem>
                <Switch checked={muted} onChange={(e) => setMuted(e.target.checked)}>
                  <ListItemHeadline>Mute this group</ListItemHeadline>
                  <ListItemSupporting>No notifications at all, whatever the level above</ListItemSupporting>
                </Switch>
              </ListItem>
            </List>
            <div>
              <Button variant="outlined" color="error" onClick={() => setLeaveOpen(true)}>
                Leave group
              </Button>
            </div>
          </section>
        ) : (
          <Button
            variant="filled"
            onClick={() => {
              setJoined(group.id, true)
              void snackbar.show({ message: `Joined ${group.name}` })
            }}
          >
            Join group
          </Button>
        )}
      </div>

      <Dialog alert open={leaveOpen} onClose={() => setLeaveOpen(false)}>
        <DialogHeadline>Leave {group.name}?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>You stop getting its posts. You can join again from Discover.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setLeaveOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="text"
            color="error"
            onClick={() => {
              setLeaveOpen(false)
              setJoined(group.id, false)
              void snackbar.show({ message: `You left ${group.name}` })
            }}
          >
            Leave
          </Button>
        </DialogActions>
      </Dialog>
    </Pane>
  )
}
