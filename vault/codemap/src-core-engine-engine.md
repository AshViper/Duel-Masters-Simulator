---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（8028行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L138 **export** class `IllegalAction`
- L140 interface `Response`
- L203 **export** fn `describeTrigger`
- L213 **export** interface `PendingEffectItem`
- L225 **export** fn `pendingEffectList`
- L251 fn `civAssignable`
- L268 fn `bindSubjectFilters`
- L300 fn `bindCondition`
- L307 fn `bindEvent`
- L336 **export** class `Ctx`
- L8023 **export** fn `cancelableSource`

## メソッド

- L349 `handle`
- L464 `manualMoveByRule`
- L504 `manual`
- L512 `nextPhase`
- L519 `enterPhase`
- L525 `runPhase`
- L669 `turnSwitch`
- L717 `chargeMana`
- L730 `playCard`
- L829 `playAlt`
- L844 `payAlt`
- L914 `battleBonus`
- L931 `attack`
- L960 `respond`
- L983 `run`
- L1019 `insertFront`
- L1023 `flushTriggers`
- L1044 `faceDownUntapped`
- L1048 `offerHandTriggers`
- L1099 `pickManaToUntap`
- L1115 `gateCandidates`
- L1122 `gateReady`
- L1132 `fireZoneGates`
- L1148 `execZoneGate`
- L1191 `addTrigger`
- L1196 `execPickTrigger`
- L1222 `takeResponse`
- L1228 `effectTasks`
- L1233 `exec`
- L2441 `hasShieldTrigger`
- L2446 `execShieldTrigger`
- L2504 `spellTriggerGranted`
- L2511 `chosenCount`
- L2518 `conditionalTrigger`
- L2526 `execAttackSwap`
- L2607 `carryAttackCount`
- L2616 `stackFromBattle`
- L2647 `execCommandUnseal`
- L2704 `finalField`
- L2710 `sealsLocked`
- L2718 `sealCard`
- L2737 `afterSealRemoved`
- L2765 `crossGear`
- L2772 `godLinkHeads`
- L2789 `linkGod`
- L2799 `checkForcedAttack`
- L2804 `execLeave`
- L3192 `payCandidates`
- L3239 `execEffect`
- L6057 `useFree`
- L6104 `playFree`
- L6140 `execMove`
- L6276 `popTop`
- L6295 `faceUpShields`
- L6301 `removeFromShield`
- L6319 `placeOnShield`
- L6342 `putUnder`
- L6368 `deckLookReplaced`
- L6375 `underPlaced`
- L6381 `fireHyperspatialTriggers`
- L6396 `setTapped`
- L6404 `moveTo`
- L6414 `putEvolutionFree`
- L6461 `evolveTask`
- L6465 `putIntoBattle`
- L6487 `lookAtTop`
- L6643 `awakenLink`
- L6678 `equipEvolveLink`
- L6713 `unlink`
- L6735 `removeOwnSeals`
- L6770 `soulRaid`
- L6803 `withTargets`
- L6976 `abilityTasks`
- L6992 `fireElementEntered`
- L7002 `triggerFrom`
- L7057 `addSimultaneousSubject`
- L7069 `untapCreature`
- L7085 `graveWatchers`
- L7089 `awake`
- L7094 `triggerOthers`
- L7102 `whoMatches`
- L7107 `emit`
- L7447 `random`
- L7453 `shuffle`
- L7468 `topOfDeck`
- L7473 `draw`
- L7520 `deckToGrave`
- L7530 `shieldStays`
- L7534 `moveCard`
- L7760 `deckLockedBy`
- L7765 `checkStateBased`
- L7821 `gameOver`
- L7841 `sendUnderToDeckBottom`
- L7856 `avertLossFromHand`
- L7873 `avertLossDestroySelf`
- L7910 `avertLossDestroyOwn`
- L7956 `avertLossUnder`
- L7972 `avertLoss`
- L8009 `name`
- L8017 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:353 · CROSS:355 · HYPERIZE:368 · CANCEL_EFFECT:377 · CONCEDE:387 · MANUAL_MOVE:390 · MANUAL_TAP:401 · MANUAL_DRAW:406 · MANUAL_SHUFFLE:411 · MANUAL_POWER:416 · MANUAL_LOG:421 · NEXT_PHASE:431 · END_TURN:434 · CHARGE_MANA:437 · PLAY_CARD:439 · ATTACK:442 · TAP_ABILITY:444

### runPhase
start:532 · draw:614 · end:624

### exec
phase:1236 · turnSwitch:1240 · effect:1244 · denyTriggers:1265 · confirmOptional:1285 · castSpell:1305 · spellToGrave:1398 · enterBattle:1564 · leave:1910 · commandUnseal:1913 · attackSwap:1916 · attackSwapOrder:1919 · pickTrigger:1932 · stepTrigger:1935 · abilityEnd:1960 · kirifudash:1963 · attackEnd:1979 · linkRelease:2004 · hyperize:2022 · blockStep:2043 · attackResolve:2071 · battle:2097 · battleWon:2203 · beforeBreak:2207 · breakShields:2215 · shieldTrigger:2418 · orderShieldTriggers:2421

### execLeave
stay:2907 · flipSource:2909 · tapSelf:2915 · millCheck:2918 · shedUnder:2930 · underToDeckBottom:2945 · awakenSelf:2955 · unflip:2958 · shedTop:2967 · seal:2981 · escape:2990 · selfToMana:3000 · destroySelf:3003 · shieldToGrave:3006 · forbiddenCores:3021 · detachGear:3031 · faceUpShieldDown:3036 · faceUpShieldToGrave:3047 · avertCost:3065 · payCards:3098 · destroyOther:3134

### execEffect
draw:3246 · addManaFromDeck:3279 · addShieldFromDeck:3281 · choose:3289 · nextSummonDiscount:3294 · sealSelf:3298 · drawPerManaCivThenBottom:3301 · drawExtra:3309 · peekTopPlay:3312 · manaThenReveal:3324 · gStrikeUsed:3341 · kingCombine:3344 · gachinkoPlay:3356 · twinSpellsThenEnter:3377 · swapElementMana:3399 · markUsed:3426 · deckTopTo:3431 · revealUntilSameCost:3490 · discardRandom:3512 · destroyDuplicates:3547 · seal:3565 · repeatSummonTriggers:3569 · parityLock:3576 · stackTwo:3586 · linkGods:3608 · lockSpellCost:3632 · gachinkoRepeat:3642 · revealDistinctTypes:3665 · markUsed:3686 · lockSpellCiv:3689 · untapFormerUnder:3700 · underRandomToGrave:3704 · discardUnder:3718 · optional:3779 · opponentMay:3789 · sBack:3793 · ifChosen:3804 · repeat:3809 · chooseDest:3834 · revealTopAll:3854 · revealUntil:3881 · revealPairByDiscard:3927 · returnThisSpell:3937 · soulRelease:3940 · winIfLastUnder:3958 · extraTurnPerTop:3966 · moveUnderMany:3973 · revealTopLure:4009 · raceTopThree:4037 · tuckUnder:4063 · flipAll:4080 · flipChosenPsychic:4090 · lockCostOfChosen:4105 · hyperPerChosenCost:4116 · equipChosenWeapon:4121 · attachGear:4146 · buzzRenda:4176 · upToTimes:4211 · magibomber:4221 · crossToEvent:4251 · recross:4255 · yobinionFor:4270 · evolveOntoSelf:4281 · launcherE:4308 · lockAllBut:4333 · manual:4351 · extraTurn:4363 · skipRestOfTurn:4368 · ownerTopOrBottom:4377 · chooseName:4390 · useOnce:4410 · zoneGate:4415 · dSwitchFlip:4417 · winGame:4423 · breakShields:4427 · selfAction:4430 · turnStatic:4487 · playFree:4515 · cancelAttack:4532 · flipSelf:4539 · destroyTopCard:4562 · splitFate:4577 · castSelfTwin:4608 · castOwnTwin:4613 · atNextTurnStart:4632 · atTurnEnd:4633 · useAbilityOf:4646 · godLink:4684 · godUnlink:4699 · swapGraveMana:4717 · shieldForce:4726 · dynamo:4742 · shieldPlus:4752 · handPlay:4794 · revealTopUse:4830 · ninjaChange:4920 · payMana:4940 · grSummon:4951 · afterAttack:4962 · unlockHyper:4970 · drawWhenDestroyed:4975 · protectBelowChosen:4979 · ownerChoose:4986 · deckSpellDuel:4998 · stealSpells:5027 · skipNextUntap:5049 · shuffleElement:5052 · chooseNumber:5065 · lookAtHand:5075 · tapOrUntap:5080 · millFoeUntilCreature:5098 · civPick:5120 · echoFoeHand:5155 · popcorn:5185 · duelistLink:5210 · foeManaZero:5238 · breakAllButChosen:5241 · markLeaveIfAttacked:5247 · bottomAndRevive:5250 · colorlessExtraBreak:5267 · revealPick:5274 · handUnderCreature:5303 · formerUnderToHand:5317 · foeBuryFaceUp:5320 · loseGame:5339 · putSelfFromHand:5342 · fight:5345 · fightPair:5353 · gachinko:5390 · flipShieldFace:5416 · forceBlock:5422 · conditional:5426 · chooseOne:5431 · lookAtTop:5464 · pickAttackTarget:5467 · redirectAttack:5483 · putSelfOnto:5498 · becomeChosen:5511 · lockAttackUpToChosenCost:5520 · enterFromGrave:5527 · castManaTwins:5530 · mekuraidDone:5566 · powerMod:5572 · grantKeyword:5592 · move:5612 · ownerSacrifice:5614 · bounce:5619 · toHand:5620 · shieldToHand:5621 · graveyardToHand:5622 · toMana:5623 · toGraveyard:5624 · toShield:5625 · toDeckBottom:5626 · toDeckTop:5627 · putIntoBattle:5628 · destroy:5630 · tap:5638 · untap:5644 · turnFaceDown:5651 · putSelfIntoBattle:5656 · warpSummon:5663 · shuffleDeck:5675 · graveToDeckBottom:5682 · keepOneEachToDeck:5705 · graveyardToDeck:5750 · refreshHandShields:5780 · selfUnder:5811 · underOrShieldPile:5824 · revealTopUseOr:5872 · peekTopUse:5889 · revealTopCard:5924 · playRevealed:5981 · soulRaid:6004 · removeOwnSeals:6006 · equipEvolveLink:6008 · awakenLink:6011 · shieldGamble:6014 · playFromHandFree:6034

### execMove
abyss:6185 · battle:6194 · under:6212 · deckTop:6215 · deckBottom:6227 · shieldTop:6229

### emit
CARD_DRAWN:7113 · CREATURE_SUMMONED:7118 · CREATURE_DESTROYED:7209 · CARD_MOVED:7252 · CREATURE_LEFT:7290 · ATTACK_DECLARED:7302 · CREATURE_TAPPED:7320 · SHIELD_LEFT:7327 · UNDER_LEFT:7342 · CARD_TARGETED:7349 · BLOCKED:7352 · BATTLE_WON:7363 · TURN_STARTED:7378 · TURN_ENDED:7381 · BROKE_SHIELDS:7384 · SHIELD_BROKEN:7391 · SHIELD_ADDED:7396 · CARD_DISCARDED:7402 · CARD_PLAYED:7422 · SPELL_CAST:7430

