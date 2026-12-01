---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/engine.ts（5513行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L105 **export** interface `ApplyResult`
- L110 **export** fn `applyAction`
- L122 **export** class `IllegalAction`
- L124 interface `Response`
- L178 **export** fn `describeTrigger`
- L188 **export** interface `PendingEffectItem`
- L198 **export** fn `pendingEffectList`
- L218 fn `bindSubjectFilters`
- L244 fn `bindCondition`
- L251 fn `bindEvent`
- L272 **export** class `Ctx`
- L5508 **export** fn `cancelableSource`

## メソッド

- L285 `handle`
- L400 `manualMoveByRule`
- L434 `manual`
- L442 `nextPhase`
- L449 `enterPhase`
- L455 `runPhase`
- L559 `turnSwitch`
- L598 `chargeMana`
- L611 `playCard`
- L703 `playAlt`
- L718 `payAlt`
- L781 `battleBonus`
- L795 `attack`
- L821 `respond`
- L844 `run`
- L880 `insertFront`
- L884 `flushTriggers`
- L905 `offerHandTriggers`
- L953 `pickManaToUntap`
- L969 `gateCandidates`
- L976 `gateReady`
- L986 `fireZoneGates`
- L1002 `execZoneGate`
- L1045 `addTrigger`
- L1050 `execPickTrigger`
- L1076 `takeResponse`
- L1082 `effectTasks`
- L1087 `exec`
- L1956 `execShieldTrigger`
- L2010 `spellTriggerGranted`
- L2017 `conditionalTrigger`
- L2023 `execAttackSwap`
- L2105 `stackFromBattle`
- L2136 `execCommandUnseal`
- L2193 `finalField`
- L2199 `sealsLocked`
- L2207 `sealCard`
- L2226 `afterSealRemoved`
- L2249 `crossGear`
- L2256 `godLinkHeads`
- L2272 `linkGod`
- L2282 `checkForcedAttack`
- L2287 `execLeave`
- L2620 `payCandidates`
- L2663 `execEffect`
- L4130 `useFree`
- L4153 `playFree`
- L4178 `execMove`
- L4247 `popTop`
- L4266 `faceUpShields`
- L4272 `removeFromShield`
- L4290 `placeOnShield`
- L4314 `putUnder`
- L4331 `setTapped`
- L4339 `moveTo`
- L4348 `putIntoBattle`
- L4368 `lookAtTop`
- L4473 `awakenLink`
- L4504 `unlink`
- L4526 `removeOwnSeals`
- L4561 `soulRaid`
- L4593 `withTargets`
- L4731 `abilityTasks`
- L4745 `triggerFrom`
- L4793 `triggerOthers`
- L4801 `whoMatches`
- L4806 `emit`
- L5060 `random`
- L5066 `shuffle`
- L5081 `topOfDeck`
- L5086 `draw`
- L5119 `deckToGrave`
- L5126 `moveCard`
- L5297 `deckLockedBy`
- L5302 `checkStateBased`
- L5345 `gameOver`
- L5365 `sendUnderToDeckBottom`
- L5380 `avertLossFromHand`
- L5397 `avertLossDestroySelf`
- L5428 `avertLossDestroyOwn`
- L5453 `avertLossUnder`
- L5469 `avertLoss`
- L5494 `name`
- L5502 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:289 · CROSS:291 · HYPERIZE:304 · CANCEL_EFFECT:313 · CONCEDE:323 · MANUAL_MOVE:326 · MANUAL_TAP:337 · MANUAL_DRAW:342 · MANUAL_SHUFFLE:347 · MANUAL_POWER:352 · MANUAL_LOG:357 · NEXT_PHASE:367 · END_TURN:370 · CHARGE_MANA:373 · PLAY_CARD:375 · ATTACK:378 · TAP_ABILITY:380

### runPhase
start:462 · draw:512 · end:522

### exec
phase:1090 · turnSwitch:1094 · effect:1098 · denyTriggers:1117 · confirmOptional:1137 · castSpell:1154 · spellToGrave:1171 · enterBattle:1250 · leave:1538 · commandUnseal:1541 · attackSwap:1544 · attackSwapOrder:1547 · pickTrigger:1560 · stepTrigger:1563 · abilityEnd:1588 · kirifudash:1591 · attackEnd:1606 · linkRelease:1631 · hyperize:1649 · blockStep:1670 · attackResolve:1690 · battle:1714 · battleWon:1782 · beforeBreak:1786 · breakShields:1794 · shieldTrigger:1934 · orderShieldTriggers:1937

### execLeave
stay:2390 · shedUnder:2392 · underToDeckBottom:2407 · unflip:2417 · shedTop:2426 · seal:2438 · escape:2447 · destroySelf:2457 · shieldToGrave:2460 · forbiddenCores:2475 · faceUpShieldToGrave:2485 · avertCost:2503 · payCards:2536 · destroyOther:2566

### execEffect
draw:2670 · addManaFromDeck:2693 · addShieldFromDeck:2695 · choose:2697 · nextSummonDiscount:2702 · markUsed:2706 · deckTopTo:2711 · revealUntilSameCost:2750 · discardRandom:2771 · destroyDuplicates:2801 · seal:2819 · discardUnder:2823 · optional:2884 · opponentMay:2894 · sBack:2898 · ifChosen:2909 · repeat:2914 · chooseDest:2937 · revealTopAll:2956 · revealUntil:2983 · attachGear:3015 · buzzRenda:3045 · upToTimes:3074 · magibomber:3084 · manual:3116 · extraTurn:3128 · skipRestOfTurn:3132 · chooseName:3141 · useOnce:3161 · zoneGate:3166 · dSwitchFlip:3168 · winGame:3174 · breakShields:3178 · selfAction:3181 · turnStatic:3238 · playFree:3256 · cancelAttack:3260 · flipSelf:3267 · destroyTopCard:3287 · splitFate:3302 · castSelfTwin:3333 · castOwnTwin:3338 · atTurnEnd:3356 · useAbilityOf:3369 · godLink:3402 · godUnlink:3417 · swapGraveMana:3435 · shieldForce:3444 · dynamo:3460 · shieldPlus:3470 · handPlay:3512 · revealTopUse:3543 · ninjaChange:3574 · payMana:3594 · grSummon:3604 · afterAttack:3615 · chooseNumber:3623 · lookAtHand:3633 · tapOrUntap:3638 · fight:3656 · fightPair:3664 · gachinko:3701 · flipShieldFace:3721 · conditional:3727 · chooseOne:3732 · lookAtTop:3755 · powerMod:3757 · grantKeyword:3775 · move:3795 · bounce:3798 · toHand:3799 · shieldToHand:3800 · graveyardToHand:3801 · toMana:3802 · toGraveyard:3803 · toShield:3804 · toDeckBottom:3805 · toDeckTop:3806 · putIntoBattle:3807 · destroy:3809 · tap:3813 · untap:3815 · putSelfIntoBattle:3822 · shuffleDeck:3829 · graveToDeckBottom:3836 · keepOneEachToDeck:3859 · graveyardToDeck:3904 · refreshHandShields:3934 · underOrShieldPile:3965 · peekTopUse:4013 · revealTopCard:4048 · playRevealed:4070 · soulRaid:4084 · removeOwnSeals:4086 · awakenLink:4088 · shieldGamble:4091 · playFromHandFree:4111

### execMove
battle:4198 · under:4208 · deckTop:4211 · deckBottom:4223 · shieldTop:4225

### emit
CARD_DRAWN:4812 · CREATURE_SUMMONED:4817 · CREATURE_DESTROYED:4892 · CARD_MOVED:4917 · CREATURE_LEFT:4931 · ATTACK_DECLARED:4943 · CREATURE_TAPPED:4953 · SHIELD_LEFT:4960 · UNDER_LEFT:4972 · CARD_TARGETED:4979 · BLOCKED:4982 · BATTLE_WON:4987 · TURN_STARTED:5000 · TURN_ENDED:5003 · BROKE_SHIELDS:5006 · SHIELD_BROKEN:5010 · SHIELD_ADDED:5015 · CARD_DISCARDED:5019 · CARD_PLAYED:5037 · SPELL_CAST:5044

