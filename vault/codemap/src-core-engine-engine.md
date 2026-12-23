---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（7270行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L198 **export** fn `describeTrigger`
- L208 **export** interface `PendingEffectItem`
- L220 **export** fn `pendingEffectList`
- L246 fn `civAssignable`
- L263 fn `bindSubjectFilters`
- L289 fn `bindCondition`
- L296 fn `bindEvent`
- L321 **export** class `Ctx`
- L7265 **export** fn `cancelableSource`

## メソッド

- L334 `handle`
- L449 `manualMoveByRule`
- L489 `manual`
- L497 `nextPhase`
- L504 `enterPhase`
- L510 `runPhase`
- L639 `turnSwitch`
- L685 `chargeMana`
- L698 `playCard`
- L796 `playAlt`
- L811 `payAlt`
- L881 `battleBonus`
- L895 `attack`
- L922 `respond`
- L945 `run`
- L981 `insertFront`
- L985 `flushTriggers`
- L1006 `faceDownUntapped`
- L1010 `offerHandTriggers`
- L1061 `pickManaToUntap`
- L1077 `gateCandidates`
- L1084 `gateReady`
- L1094 `fireZoneGates`
- L1110 `execZoneGate`
- L1153 `addTrigger`
- L1158 `execPickTrigger`
- L1184 `takeResponse`
- L1190 `effectTasks`
- L1195 `exec`
- L2303 `hasShieldTrigger`
- L2308 `execShieldTrigger`
- L2366 `spellTriggerGranted`
- L2373 `chosenCount`
- L2380 `conditionalTrigger`
- L2388 `execAttackSwap`
- L2469 `carryAttackCount`
- L2478 `stackFromBattle`
- L2509 `execCommandUnseal`
- L2566 `finalField`
- L2572 `sealsLocked`
- L2580 `sealCard`
- L2599 `afterSealRemoved`
- L2627 `crossGear`
- L2634 `godLinkHeads`
- L2651 `linkGod`
- L2661 `checkForcedAttack`
- L2666 `execLeave`
- L3040 `payCandidates`
- L3087 `execEffect`
- L5395 `useFree`
- L5442 `playFree`
- L5478 `execMove`
- L5614 `popTop`
- L5633 `faceUpShields`
- L5639 `removeFromShield`
- L5657 `placeOnShield`
- L5680 `putUnder`
- L5706 `deckLookReplaced`
- L5713 `underPlaced`
- L5719 `fireHyperspatialTriggers`
- L5734 `setTapped`
- L5742 `moveTo`
- L5752 `putEvolutionFree`
- L5799 `evolveTask`
- L5803 `putIntoBattle`
- L5825 `lookAtTop`
- L5977 `awakenLink`
- L6009 `unlink`
- L6031 `removeOwnSeals`
- L6066 `soulRaid`
- L6099 `withTargets`
- L6254 `abilityTasks`
- L6270 `fireElementEntered`
- L6280 `triggerFrom`
- L6335 `addSimultaneousSubject`
- L6347 `untapCreature`
- L6357 `graveWatchers`
- L6361 `awake`
- L6366 `triggerOthers`
- L6374 `whoMatches`
- L6379 `emit`
- L6708 `random`
- L6714 `shuffle`
- L6729 `topOfDeck`
- L6734 `draw`
- L6776 `deckToGrave`
- L6786 `moveCard`
- L7007 `deckLockedBy`
- L7012 `checkStateBased`
- L7063 `gameOver`
- L7083 `sendUnderToDeckBottom`
- L7098 `avertLossFromHand`
- L7115 `avertLossDestroySelf`
- L7152 `avertLossDestroyOwn`
- L7198 `avertLossUnder`
- L7214 `avertLoss`
- L7251 `name`
- L7259 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:338 · CROSS:340 · HYPERIZE:353 · CANCEL_EFFECT:362 · CONCEDE:372 · MANUAL_MOVE:375 · MANUAL_TAP:386 · MANUAL_DRAW:391 · MANUAL_SHUFFLE:396 · MANUAL_POWER:401 · MANUAL_LOG:406 · NEXT_PHASE:416 · END_TURN:419 · CHARGE_MANA:422 · PLAY_CARD:424 · ATTACK:427 · TAP_ABILITY:429

### runPhase
start:517 · draw:585 · end:595

### exec
phase:1198 · turnSwitch:1202 · effect:1206 · denyTriggers:1227 · confirmOptional:1247 · castSpell:1267 · spellToGrave:1346 · enterBattle:1491 · leave:1823 · commandUnseal:1826 · attackSwap:1829 · attackSwapOrder:1832 · pickTrigger:1845 · stepTrigger:1848 · abilityEnd:1873 · kirifudash:1876 · attackEnd:1892 · linkRelease:1917 · hyperize:1935 · blockStep:1956 · attackResolve:1984 · battle:2010 · battleWon:2107 · beforeBreak:2111 · breakShields:2119 · shieldTrigger:2280 · orderShieldTriggers:2283

### execLeave
stay:2769 · millCheck:2771 · shedUnder:2783 · underToDeckBottom:2798 · awakenSelf:2808 · unflip:2811 · shedTop:2820 · seal:2832 · escape:2841 · selfToMana:2851 · destroySelf:2854 · shieldToGrave:2857 · forbiddenCores:2872 · detachGear:2882 · faceUpShieldDown:2887 · faceUpShieldToGrave:2898 · avertCost:2916 · payCards:2949 · destroyOther:2985

### execEffect
draw:3094 · addManaFromDeck:3127 · addShieldFromDeck:3129 · choose:3137 · nextSummonDiscount:3142 · sealSelf:3146 · drawPerManaCivThenBottom:3149 · drawExtra:3157 · peekTopPlay:3160 · manaThenReveal:3172 · gStrikeUsed:3189 · kingCombine:3192 · gachinkoPlay:3204 · twinSpellsThenEnter:3225 · swapElementMana:3247 · markUsed:3274 · deckTopTo:3279 · revealUntilSameCost:3338 · discardRandom:3360 · destroyDuplicates:3395 · seal:3413 · repeatSummonTriggers:3417 · parityLock:3424 · stackTwo:3434 · linkGods:3456 · lockSpellCost:3480 · gachinkoRepeat:3490 · revealDistinctTypes:3513 · markUsed:3534 · lockSpellCiv:3537 · untapFormerUnder:3548 · underRandomToGrave:3552 · discardUnder:3566 · optional:3627 · opponentMay:3637 · sBack:3641 · ifChosen:3652 · repeat:3657 · chooseDest:3682 · revealTopAll:3702 · revealUntil:3729 · revealPairByDiscard:3767 · returnThisSpell:3777 · soulRelease:3780 · tuckUnder:3798 · flipAll:3811 · flipChosenPsychic:3821 · lockCostOfChosen:3836 · hyperPerChosenCost:3843 · equipChosenWeapon:3848 · attachGear:3869 · buzzRenda:3899 · upToTimes:3928 · magibomber:3938 · crossToEvent:3968 · recross:3972 · yobinionFor:3987 · evolveOntoSelf:3998 · launcherE:4025 · lockAllBut:4050 · manual:4068 · extraTurn:4080 · skipRestOfTurn:4084 · ownerTopOrBottom:4093 · chooseName:4106 · useOnce:4126 · zoneGate:4131 · dSwitchFlip:4133 · winGame:4139 · breakShields:4143 · selfAction:4146 · turnStatic:4203 · playFree:4225 · cancelAttack:4242 · flipSelf:4249 · destroyTopCard:4272 · splitFate:4287 · castSelfTwin:4318 · castOwnTwin:4323 · atNextTurnStart:4342 · atTurnEnd:4343 · useAbilityOf:4356 · godLink:4394 · godUnlink:4409 · swapGraveMana:4427 · shieldForce:4436 · dynamo:4452 · shieldPlus:4462 · handPlay:4504 · revealTopUse:4540 · ninjaChange:4630 · payMana:4650 · grSummon:4661 · afterAttack:4672 · unlockHyper:4680 · drawWhenDestroyed:4685 · protectBelowChosen:4689 · ownerChoose:4696 · chooseNumber:4708 · lookAtHand:4718 · tapOrUntap:4723 · fight:4741 · fightPair:4749 · gachinko:4786 · flipShieldFace:4808 · forceBlock:4814 · conditional:4818 · chooseOne:4823 · lookAtTop:4854 · redirectAttack:4857 · putSelfOnto:4872 · becomeChosen:4885 · lockAttackUpToChosenCost:4894 · enterFromGrave:4901 · castManaTwins:4904 · mekuraidDone:4940 · powerMod:4946 · grantKeyword:4966 · move:4986 · ownerSacrifice:4988 · bounce:4993 · toHand:4994 · shieldToHand:4995 · graveyardToHand:4996 · toMana:4997 · toGraveyard:4998 · toShield:4999 · toDeckBottom:5000 · toDeckTop:5001 · putIntoBattle:5002 · destroy:5004 · tap:5012 · untap:5014 · turnFaceDown:5021 · putSelfIntoBattle:5026 · warpSummon:5033 · shuffleDeck:5045 · graveToDeckBottom:5052 · keepOneEachToDeck:5075 · graveyardToDeck:5120 · refreshHandShields:5150 · selfUnder:5181 · underOrShieldPile:5194 · peekTopUse:5242 · revealTopCard:5277 · playRevealed:5322 · soulRaid:5345 · removeOwnSeals:5347 · awakenLink:5349 · shieldGamble:5352 · playFromHandFree:5372

### execMove
abyss:5523 · battle:5532 · under:5550 · deckTop:5553 · deckBottom:5565 · shieldTop:5567

### emit
CARD_DRAWN:6385 · CREATURE_SUMMONED:6390 · CREATURE_DESTROYED:6481 · CARD_MOVED:6520 · CREATURE_LEFT:6558 · ATTACK_DECLARED:6570 · CREATURE_TAPPED:6586 · SHIELD_LEFT:6593 · UNDER_LEFT:6608 · CARD_TARGETED:6615 · BLOCKED:6618 · BATTLE_WON:6629 · TURN_STARTED:6643 · TURN_ENDED:6646 · BROKE_SHIELDS:6649 · SHIELD_BROKEN:6654 · SHIELD_ADDED:6659 · CARD_DISCARDED:6665 · CARD_PLAYED:6685 · SPELL_CAST:6692

