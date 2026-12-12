---
title: "Acceleration Week: three rooms you solve with a camera and a strip of film"
date: 2026-12-12
discipline: design
authors: [author-1359828282303844404, author-1225896471812112426]
summary: "In one week Heritage moved into its real project and gained its core loop: photograph an object, paste the photo onto a damaged film frame, and a copy of that object appears in the room. Here is how the loop works, and the three grey-box rooms built to teach it."
tags: [Film Reel, Puzzle Design, Playtesting, Acceleration Week]
cover: /media/2026-12-12-acceleration-week/cover.jpg
coverAlt: "A grey-box corridor with a wooden door that has a round clock mounted on it, a teal alarm clock on a pedestal beside the door, and the prompt Q Open film at the bottom of the screen."
draft: false
---

Devlog #2

Hi everyone! During this week's Acceleration Week, we made some exciting progress on Heritage!

We finalized our core gameplay mechanics, focusing on taking photos and piecing together film reels to solve puzzles. We also completed the knowledge-lock puzzle designs for our first three levels, built the levels, and conducted playtests.

Through testing, we're exploring how to make our core mechanics more intuitive and create a smooth learning curve across the levels.

We're excited to keep refining the gameplay and bringing the world of Heritage to life!

<hx-gallery caption="Two of the three rooms in this week's build. Everything is grey-box except the doors and the clocks.">

![A grey-box corridor with a wooden door that has a round clock mounted on it, a teal alarm clock on a pedestal beside the door, and the prompt Q Open film](/media/2026-12-12-acceleration-week/clock-door.webp)
![A hand holding a strip of film whose single frame shows the room with a door-shaped black gap outlined in yellow, in front of a grey-box wall with a wooden door](/media/2026-12-12-acceleration-week/film-in-hand.webp)

</hx-gallery>

That is the short version. The rest of this entry is the long one: what the loop is now, how it works underneath, and what each of the three rooms is there to teach.

It also marks a change. [The last entry](https://kingslayerrq.github.io/heritage-devlog/posts/2026-11-18-missing-frame-prototype/) showed a prototype where the film plays and you act out its missing frames. This week the game moved into its real project, and the build that came out of it is about the other half of the idea: the camera, and the repair. Story film playback is still planned. It is not in this build.

<hx-note kind="clue">

**The loop, in one sentence.** A photo of a thing, pasted onto a gap in the film that has the same shape, puts that thing into the room.

</hx-note>

## The loop in one picture

```mermaid
flowchart LR
  subgraph look [Look]
    direction TB
    A[Enter a room] --> B[Open its film] --> C[Find the gap]
  end
  subgraph shoot [Photograph]
    direction TB
    D[Raise the camera] --> E[Photograph an object] --> F[Photo joins the Archive]
  end
  subgraph repair [Repair]
    direction TB
    G[Open the toolbox] --> H[Paste the photo on the gap] --> I[A copy appears]
  end
  look --> shoot --> repair --> J[The way opens]
```

Every room that matters has a film, and every film has at least one frame with a piece missing. The frame is a picture of the room you are standing in. The gap is the part of that picture somebody needs to put back.

## Four things your hands can be doing

You are always in exactly one of four modes, and the keys only mean something in the mode they belong to. You walk with the usual keys, hold <kbd>Shift</kbd> to run, and there is no jump.

| Mode | How you get there | What you can do | Can you walk? |
| --- | --- | --- | --- |
| `Standing` | Where you start | <kbd>F</kbd> uses the object you are aiming at | Yes |
| `CameraRaised` | <kbd>E</kbd> | Left mouse takes a photo | Yes |
| `FilmInHand` | <kbd>Q</kbd> | Look at this room's film and its gaps | Yes |
| `AtToolbox` | <kbd>Space</kbd> | Pick up photos, turn them, paste them | No |

Only `Standing` leads to the other three, and each of them leads only back to `Standing`. You cannot hold the camera and the film at once. That is deliberate: every mode has one job, and there is never a question of which hand a key belongs to.

## A photo records a state

Objects in a room can have named states. A door is `Closed` or `Open`. <kbd>F</kbd> moves the object you are aiming at to its next state.

Raise the camera, aim at something that can be photographed, and click. The screen flashes, the viewfinder corners snap in like a shutter, and the historian says a line about what you just took. The lines are placeholders for now.

The photo records two things: the object, and the state it was in at that moment. That second part is the whole game. A photo of an open door and a photo of a closed door are different photos.

A few rules fell out of building it:

- **One photo per object and state.** Photograph the same closed door twice and you still have one photo. Open it, photograph it again, and you have two.
- **Each room has its own Archive.** The Archive is the set of photos you took in the room you are in. Walk into the next room and both the film and the Archive in your hands change to that room's.
- **A photo cannot leave its room.** You cannot solve room two with something you photographed in room one.
- **The camera reaches further than the hand.** You can photograph a door from across the room, even though you would have to walk up to it to use it.

## Pasting makes a copy

<kbd>Space</kbd> takes you to the toolbox. The view drops to the floor, a cloth rolls out, and on it are the room's film strip and the photos in its Archive. Above the strip a line reads *Select a frame to repair*. Click a frame and it comes to the middle, large. Pick up a photo and carry it to the gap.

Whether the photo goes on is decided by one thing: its **outline**. Every photographable object has one, every gap has one, and a photo fits when the two match. A door-shaped gap takes a photo of a door.

When it fits, a **copy** of the photographed object appears in the room, at the spot the gap stands for, already in the state the photo shows. Paste a photo of an open door and the copy appears open.

Under the hood the copy is not a special prop. It is the original, spawned again with the original as its template, so whatever a designer set up on the object in the level is on the copy too:

```cpp
// The original is the template, so that what a designer set up on it in the level is on the copy too
FActorSpawnParameters SpawnParameters;
SpawnParameters.Template = Original;
SpawnParameters.Owner = this;

// The copy's object state component reads these when it begins play
CopyStartState = Photo.StateName;
CopyOriginal = Original;

AActor* NewCopy = World->SpawnActor<AActor>(Original->GetClass(), SpawnTransform, SpawnParameters);
```

So a copy behaves like the thing it was copied from. A copied door can be used. Two things set it apart: it can carry an overlay that tells it from an original, and it cannot be photographed. There are no copies of copies.

Things in the room can also go away when a gap is filled. That is how a copy can stand somewhere that used to be solid wall.

## What makes it a lock

A gap accepts any photo with the right outline. A copy appears, and often nothing else happens. The room only responds when the photo is the one the gap was waiting for.

That check is short enough to show whole. This is it, with the logging taken out:

```cpp
void AHeritageCopySpawnPoint::TriggerMechanismIfAccepted(const FHeritagePhoto& Photo, float AngleDegrees)
{
	if (!AcceptedObject || Photo.Subject != AcceptedObject)
	{
		return;
	}

	if (!AcceptedState.IsNone() && Photo.StateName != AcceptedState)
	{
		return;
	}

	if (bAsksForAngle)
	{
		const float AngleOff = FMath::Abs(FMath::FindDeltaAngleDegrees(AcceptedAngle, AngleDegrees));
		if (AngleOff > AngleTolerance)
		{
			return;
		}
	}

	if (MechanismSound)
	{
		UGameplayStatics::PlaySound2D(this, MechanismSound);
	}

	OnMechanismTriggered.Broadcast(Copy.Get());
}
```

Three questions: is it the right object, in the right state, at the right angle? Nothing in your pockets answers them. There is no key item. What opens the room is working out what the film is asking for, and that is what we mean by a **knowledge-lock**.

Getting it wrong costs nothing. A photo that fits but is not the answer still makes its copy, and you can paste another over it.

### The third question: angle

The first room never asks about angle. The other two do, and it changed the toolbox.

A gap can ask for a photo to be pasted turned. In the toolbox you turn a photo by dragging its edge, and it is drawn on the film at the angle you left it. The copy in the room appears turned by the same amount. Paste the same photo again at a different angle and the copy that is already there turns; it is not replaced.

How close is close enough is a number, `AngleTolerance`, and right now it is 10 degrees to either side. In the project that value carries a note saying it stays there until playtests settle it.

## Three rooms

All three rooms sit in one level, joined by a corridor. The doors and the clocks are models; nearly everything else is still a grey box.

| Room | What is in it | What its film asks |
| --- | --- | --- |
| Level 1 | A door, a wall, and a one-frame film with a door-shaped gap | Outline only |
| Level 2 | A standing clock with no dial, an alarm clock on a stand, graffiti on one wall | Outline and angle |
| Level 3 | A door with a clock mounted on it, an alarm clock by the entrance | Outline and angle, and the lock is a door |

**Level 1** teaches the sentence from the top of this entry and nothing else. Its film has a single frame. There is also a crack in the wall that looks into a hidden corridor, so there is somewhere to want to get to.

**Level 2** keeps every piece from Level 1 and adds the angle. The gap is where the standing clock's dial should be. The alarm clock's dial shows one fixed time and cannot be used, so the only thing you control is how you paste what you photographed. The graffiti is the hint.

**Level 3** uses the same rule on a door. The clock is mounted on the door itself, and when the gap is satisfied the door swings open and carries the clock with it.

We are leaving the answers out. The rooms are short, and the point of them is the moment you see what the film wants.

The clock models were made for this. Each clock was imported as a body without a dial, with one shared dial as a separate piece, so that a dial can appear on any clock at whatever angle the pasted photo has.

## Teaching it without a manual

None of this works if a player has to be told the keys. The build prompts for one thing at a time, and only once the previous thing has happened:

1. <kbd>Q</kbd> *Open film*, once, on entering each room that has a film.
2. <kbd>E</kbd> *Raise camera*, after the film has been put away for the first time.
3. <kbd>Space</kbd> *Open the film toolbox*, after the first photo.
4. In the toolbox, how to pick up a photo, then *Drag the photo onto the gap*.

The film itself is held in the left hand and slides in from the left, showing each frame's picture, its gaps, and anything already pasted on them. The camera is in the right hand and comes up to the eye before the viewfinder shows.

Several changes went in at the end of the week that all push the same way, towards fewer steps and easier reading:

- Picking up a photo in the toolbox takes one click, and it can be turned and pasted without putting it down.
- Film frames and photos are drawn at the proportions of their pictures, and the film is larger both in the hand and in the toolbox.
- The Level 3 frame picture is brighter.
- The corridor between the first two rooms is twice as wide as it was.

## Built in parallel

The loop and its interface were built by different people in the same few days. What made that possible was agreeing first on a single contract: one object the interface talks to, a short list of things it can read, a shorter list of things it can ask for, and a rule.

> The UI reads and asks. It never changes these values and never decides an outcome.

Pasting is one call that answers `Placed` or `DoesNotFit`. The interface shows the result; it does not work it out. The logic side also shipped console commands that add a photo or paste one directly, so each step could be tested before the screen for it existed.

## What comes next

<!-- Playtest notes will be added here once they have been written up. -->

We ran playtests this week, and they are why the learning curve is the thing we are looking at hardest. Three rooms is enough to see whether a player who understood Level 1 is ready for the angle in Level 2, or whether that step is too tall.

What is known to be ahead:

- [ ] Write up what the playtests showed and tune from it, starting with the angle tolerance.
- [ ] Bring back story film playback, so a repaired film can be watched.
- [ ] Replace the historian's placeholder lines.
- [ ] Keep replacing grey boxes with the manor.

<hx-build changelist="10992" date="2026-12-11">

- The core loop: use, photograph, Archive, film in hand, toolbox, paste, copy.
- Photos record an object and its state; each room keeps its own Archive.
- Gaps can ask for an angle; photos can be turned in the toolbox.
- Levels 1 to 3 in one level, joined by a corridor.
- Step-by-step key prompts, a camera in the right hand, the film in the left.
- Placeholder clock and door models, and placeholder sound effects.

</hx-build>
