---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5430行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L104 **export** interface `ApplyResult`
- L109 **export** fn `applyAction`
- L121 **export** class `IllegalAction`
- L123 interface `Response`
- L177 **export** fn `describeTrigger`
- L187 **export** interface `PendingEffectItem`
- L197 **export** fn `pendingEffectList`
- L217 fn `bindSubjectFilters`
- L243 fn `bindCondition`
- L250 fn `bindEvent`
- L268 **export** class `Ctx`
- L5425 **export** fn `cancelableSource`

## メソッド

- L281 `handle`
- L396 `manualMoveByRule`
- L430 `manual`
- L438 `nextPhase`
- L445 `enterPhase`
- L451 `runPhase`
- L555 `turnSwitch`
- L594 `chargeMana`
- L607 `playCard`
- L699 `playAlt`
- L714 `payAlt`
- L774 `battleBonus`
- L788 `attack`
- L814 `respond`
- L837 `run`
- L858 `insertFront`
- L862 `flushTriggers`
- L883 `offerHandTriggers`
- L929 `pickManaToUntap`
- L945 `gateCandidates`
- L952 `gateReady`
- L962 `fireZoneGates`
- L978 `execZoneGate`
- L1021 `addTrigger`
- L1026 `execPickTrigger`
- L1049 `takeResponse`
- L1055 `effectTasks`
- L1060 `exec`
- L1904 `execShieldTrigger`
- L1958 `spellTriggerGranted`
- L1965 `conditionalTrigger`
- L1971 `execAttackSwap`
- L2053 `stackFromBattle`
- L2084 `execCommandUnseal`
- L2141 `finalField`
- L2147 `sealsLocked`
- L2155 `sealCard`
- L2174 `afterSealRemoved`
- L2197 `crossGear`
- L2204 `godLinkHeads`
- L2220 `linkGod`
- L2230 `checkForcedAttack`
- L2235 `execLeave`
- L2568 `payCandidates`
- L2611 `execEffect`
- L4054 `useFree`
- L4072 `playFree`
- L4097 `execMove`
- L4164 `popTop`
- L4183 `faceUpShields`
- L4189 `removeFromShield`
- L4207 `placeOnShield`
- L4231 `putUnder`
- L4248 `setTapped`
- L4256 `moveTo`
- L4265 `putIntoBattle`
- L4285 `lookAtTop`
- L4390 `awakenLink`
- L4421 `unlink`
- L4443 `removeOwnSeals`
- L4478 `soulRaid`
- L4510 `withTargets`
- L4648 `abilityTasks`
- L4662 `triggerFrom`
- L4710 `triggerOthers`
- L4718 `whoMatches`
- L4723 `emit`
- L4977 `random`
- L4983 `shuffle`
- L4998 `topOfDeck`
- L5003 `draw`
- L5036 `deckToGrave`
- L5043 `moveCard`
- L5214 `deckLockedBy`
- L5219 `checkStateBased`
- L5262 `gameOver`
- L5282 `sendUnderToDeckBottom`
- L5297 `avertLossFromHand`
- L5314 `avertLossDestroySelf`
- L5345 `avertLossDestroyOwn`
- L5370 `avertLossUnder`
- L5386 `avertLoss`
- L5411 `name`
- L5419 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:285 · CROSS:287 · HYPERIZE:300 · CANCEL_EFFECT:309 · CONCEDE:319 · MANUAL_MOVE:322 · MANUAL_TAP:333 · MANUAL_DRAW:338 · MANUAL_SHUFFLE:343 · MANUAL_POWER:348 · MANUAL_LOG:353 · NEXT_PHASE:363 · END_TURN:366 · CHARGE_MANA:369 · PLAY_CARD:371 · ATTACK:374 · TAP_ABILITY:376

### runPhase
start:458 · draw:508 · end:518

### exec
phase:1063 · turnSwitch:1067 · effect:1071 · denyTriggers:1090 · confirmOptional:1110 · castSpell:1127 · spellToGrave:1144 · enterBattle:1223 · leave:1511 · commandUnseal:1514 · attackSwap:1517 · attackSwapOrder:1520 · pickTrigger:1533 · abilityEnd:1536 · kirifudash:1539 · attackEnd:1554 · linkRelease:1579 · hyperize:1597 · blockStep:1618 · attackResolve:1638 · battle:1662 · battleWon:1730 · beforeBreak:1734 · breakShields:1742 · shieldTrigger:1882 · orderShieldTriggers:1885

### execLeave
stay:2338 · shedUnder:2340 · underToDeckBottom:2355 · unflip:2365 · shedTop:2374 · seal:2386 · escape:2395 · destroySelf:2405 · shieldToGrave:2408 · forbiddenCores:2423 · faceUpShieldToGrave:2433 · avertCost:2451 · payCards:2484 · destroyOther:2514

### execEffect
draw:2618 · addManaFromDeck:2641 · addShieldFromDeck:2643 · choose:2645 · nextSummonDiscount:2650 · markUsed:2654 · deckTopTo:2659 · revealUntilSameCost:2698 · discardRandom:2719 · destroyDuplicates:2749 · seal:2767 · discardUnder:2771 · optional:2832 · opponentMay:2842 · sBack:2846 · ifChosen:2857 · repeat:2862 · chooseDest:2877 · revealTopAll:2896 · revealUntil:2923 · attachGear:2955 · buzzRenda:2985 · upToTimes:3014 · magibomber:3024 · manual:3056 · extraTurn:3068 · skipRestOfTurn:3072 · chooseName:3081 · useOnce:3101 · zoneGate:3106 · dSwitchFlip:3108 · winGame:3114 · breakShields:3118 · selfAction:3121 · turnStatic:3172 · playFree:3190 · cancelAttack:3194 · flipSelf:3201 · destroyTopCard:3221 · splitFate:3236 · castSelfTwin:3267 · castOwnTwin:3272 · atTurnEnd:3290 · useAbilityOf:3303 · godLink:3336 · godUnlink:3351 · swapGraveMana:3369 · shieldForce:3378 · dynamo:3394 · shieldPlus:3404 · handPlay:3446 · revealTopUse:3477 · ninjaChange:3508 · grSummon:3528 · afterAttack:3539 · chooseNumber:3547 · lookAtHand:3557 · tapOrUntap:3562 · fight:3580 · fightPair:3588 · gachinko:3625 · flipShieldFace:3645 · conditional:3651 · chooseOne:3656 · lookAtTop:3679 · powerMod:3681 · grantKeyword:3699 · move:3719 · bounce:3722 · toHand:3723 · shieldToHand:3724 · graveyardToHand:3725 · toMana:3726 · toGraveyard:3727 · toShield:3728 · toDeckBottom:3729 · toDeckTop:3730 · putIntoBattle:3731 · destroy:3733 · tap:3737 · untap:3739 · putSelfIntoBattle:3746 · shuffleDeck:3753 · graveToDeckBottom:3760 · keepOneEachToDeck:3783 · graveyardToDeck:3828 · refreshHandShields:3858 · underOrShieldPile:3889 · peekTopUse:3937 · revealTopCard:3972 · playRevealed:3994 · soulRaid:4008 · removeOwnSeals:4010 · awakenLink:4012 · shieldGamble:4015 · playFromHandFree:4035

### execMove
battle:4117 · under:4125 · deckTop:4128 · deckBottom:4140 · shieldTop:4142

### emit
CARD_DRAWN:4729 · CREATURE_SUMMONED:4734 · CREATURE_DESTROYED:4809 · CARD_MOVED:4834 · CREATURE_LEFT:4848 · ATTACK_DECLARED:4860 · CREATURE_TAPPED:4870 · SHIELD_LEFT:4877 · UNDER_LEFT:4889 · CARD_TARGETED:4896 · BLOCKED:4899 · BATTLE_WON:4904 · TURN_STARTED:4917 · TURN_ENDED:4920 · BROKE_SHIELDS:4923 · SHIELD_BROKEN:4927 · SHIELD_ADDED:4932 · CARD_DISCARDED:4936 · CARD_PLAYED:4954 · SPELL_CAST:4961

