---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5374行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L104 **export** interface `ApplyResult`
- L109 **export** fn `applyAction`
- L121 **export** class `IllegalAction`
- L123 interface `Response`
- L176 **export** fn `describeTrigger`
- L186 **export** interface `PendingEffectItem`
- L196 **export** fn `pendingEffectList`
- L216 fn `bindSubjectFilters`
- L242 fn `bindCondition`
- L249 fn `bindEvent`
- L267 **export** class `Ctx`
- L5369 **export** fn `cancelableSource`

## メソッド

- L280 `handle`
- L395 `manualMoveByRule`
- L429 `manual`
- L437 `nextPhase`
- L444 `enterPhase`
- L450 `runPhase`
- L554 `turnSwitch`
- L592 `chargeMana`
- L605 `playCard`
- L697 `playAlt`
- L712 `payAlt`
- L772 `battleBonus`
- L786 `attack`
- L812 `respond`
- L835 `run`
- L856 `insertFront`
- L860 `flushTriggers`
- L881 `offerHandTriggers`
- L927 `pickManaToUntap`
- L943 `gateCandidates`
- L950 `gateReady`
- L960 `fireZoneGates`
- L976 `execZoneGate`
- L1019 `addTrigger`
- L1024 `execPickTrigger`
- L1047 `takeResponse`
- L1053 `effectTasks`
- L1058 `exec`
- L1882 `execShieldTrigger`
- L1936 `spellTriggerGranted`
- L1943 `conditionalTrigger`
- L1949 `execAttackSwap`
- L2023 `stackFromBattle`
- L2054 `execCommandUnseal`
- L2111 `finalField`
- L2117 `sealsLocked`
- L2125 `sealCard`
- L2144 `afterSealRemoved`
- L2167 `crossGear`
- L2174 `godLinkHeads`
- L2190 `linkGod`
- L2200 `checkForcedAttack`
- L2205 `execLeave`
- L2523 `payCandidates`
- L2565 `execEffect`
- L4001 `useFree`
- L4019 `playFree`
- L4044 `execMove`
- L4111 `popTop`
- L4130 `faceUpShields`
- L4136 `removeFromShield`
- L4154 `placeOnShield`
- L4178 `putUnder`
- L4195 `setTapped`
- L4203 `moveTo`
- L4212 `putIntoBattle`
- L4232 `lookAtTop`
- L4337 `awakenLink`
- L4368 `unlink`
- L4390 `removeOwnSeals`
- L4425 `soulRaid`
- L4457 `withTargets`
- L4593 `abilityTasks`
- L4607 `triggerFrom`
- L4655 `triggerOthers`
- L4663 `whoMatches`
- L4668 `emit`
- L4921 `random`
- L4927 `shuffle`
- L4942 `topOfDeck`
- L4947 `draw`
- L4980 `deckToGrave`
- L4987 `moveCard`
- L5158 `deckLockedBy`
- L5163 `checkStateBased`
- L5206 `gameOver`
- L5226 `sendUnderToDeckBottom`
- L5241 `avertLossFromHand`
- L5258 `avertLossDestroySelf`
- L5289 `avertLossDestroyOwn`
- L5314 `avertLossUnder`
- L5330 `avertLoss`
- L5355 `name`
- L5363 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:284 · CROSS:286 · HYPERIZE:299 · CANCEL_EFFECT:308 · CONCEDE:318 · MANUAL_MOVE:321 · MANUAL_TAP:332 · MANUAL_DRAW:337 · MANUAL_SHUFFLE:342 · MANUAL_POWER:347 · MANUAL_LOG:352 · NEXT_PHASE:362 · END_TURN:365 · CHARGE_MANA:368 · PLAY_CARD:370 · ATTACK:373 · TAP_ABILITY:375

### runPhase
start:457 · draw:507 · end:517

### exec
phase:1061 · turnSwitch:1065 · effect:1069 · denyTriggers:1088 · confirmOptional:1108 · castSpell:1125 · spellToGrave:1142 · enterBattle:1221 · leave:1489 · commandUnseal:1492 · attackSwap:1495 · attackSwapOrder:1498 · pickTrigger:1511 · abilityEnd:1514 · kirifudash:1517 · attackEnd:1532 · linkRelease:1557 · hyperize:1575 · blockStep:1596 · attackResolve:1616 · battle:1640 · battleWon:1708 · beforeBreak:1712 · breakShields:1720 · shieldTrigger:1860 · orderShieldTriggers:1863

### execLeave
stay:2308 · shedUnder:2310 · underToDeckBottom:2325 · unflip:2335 · shedTop:2344 · seal:2356 · escape:2365 · destroySelf:2375 · forbiddenCores:2378 · faceUpShieldToGrave:2388 · avertCost:2406 · payCards:2439 · destroyOther:2469

### execEffect
draw:2572 · addManaFromDeck:2595 · addShieldFromDeck:2597 · choose:2599 · nextSummonDiscount:2604 · markUsed:2608 · deckTopTo:2613 · revealUntilSameCost:2652 · discardRandom:2673 · destroyDuplicates:2703 · seal:2721 · discardUnder:2725 · optional:2786 · opponentMay:2796 · sBack:2800 · ifChosen:2811 · repeat:2816 · chooseDest:2831 · revealTopAll:2850 · revealUntil:2877 · attachGear:2909 · buzzRenda:2939 · upToTimes:2968 · magibomber:2978 · manual:3010 · extraTurn:3022 · skipRestOfTurn:3026 · chooseName:3035 · useOnce:3055 · zoneGate:3060 · dSwitchFlip:3062 · winGame:3068 · breakShields:3072 · selfAction:3075 · turnStatic:3126 · playFree:3144 · flipSelf:3148 · destroyTopCard:3168 · splitFate:3183 · castSelfTwin:3214 · castOwnTwin:3219 · atTurnEnd:3237 · useAbilityOf:3250 · godLink:3283 · godUnlink:3298 · swapGraveMana:3316 · shieldForce:3325 · dynamo:3341 · shieldPlus:3351 · handPlay:3393 · revealTopUse:3424 · ninjaChange:3455 · grSummon:3475 · afterAttack:3486 · chooseNumber:3494 · lookAtHand:3504 · tapOrUntap:3509 · fight:3527 · fightPair:3535 · gachinko:3572 · flipShieldFace:3592 · conditional:3598 · chooseOne:3603 · lookAtTop:3626 · powerMod:3628 · grantKeyword:3646 · move:3666 · bounce:3669 · toHand:3670 · shieldToHand:3671 · graveyardToHand:3672 · toMana:3673 · toGraveyard:3674 · toShield:3675 · toDeckBottom:3676 · toDeckTop:3677 · putIntoBattle:3678 · destroy:3680 · tap:3684 · untap:3686 · putSelfIntoBattle:3693 · shuffleDeck:3700 · graveToDeckBottom:3707 · keepOneEachToDeck:3730 · graveyardToDeck:3775 · refreshHandShields:3805 · underOrShieldPile:3836 · peekTopUse:3884 · revealTopCard:3919 · playRevealed:3941 · soulRaid:3955 · removeOwnSeals:3957 · awakenLink:3959 · shieldGamble:3962 · playFromHandFree:3982

### execMove
battle:4064 · under:4072 · deckTop:4075 · deckBottom:4087 · shieldTop:4089

### emit
CARD_DRAWN:4674 · CREATURE_SUMMONED:4679 · CREATURE_DESTROYED:4754 · CARD_MOVED:4779 · CREATURE_LEFT:4793 · ATTACK_DECLARED:4804 · CREATURE_TAPPED:4814 · SHIELD_LEFT:4821 · UNDER_LEFT:4833 · CARD_TARGETED:4840 · BLOCKED:4843 · BATTLE_WON:4848 · TURN_STARTED:4861 · TURN_ENDED:4864 · BROKE_SHIELDS:4867 · SHIELD_BROKEN:4871 · SHIELD_ADDED:4876 · CARD_DISCARDED:4880 · CARD_PLAYED:4898 · SPELL_CAST:4905

