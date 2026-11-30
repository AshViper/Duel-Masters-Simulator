---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5363行）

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
- L5358 **export** fn `cancelableSource`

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
- L1879 `execShieldTrigger`
- L1932 `spellTriggerGranted`
- L1939 `conditionalTrigger`
- L1945 `execAttackSwap`
- L2015 `stackFromBattle`
- L2046 `execCommandUnseal`
- L2103 `finalField`
- L2109 `sealsLocked`
- L2117 `sealCard`
- L2136 `afterSealRemoved`
- L2159 `crossGear`
- L2166 `godLinkHeads`
- L2182 `linkGod`
- L2192 `checkForcedAttack`
- L2197 `execLeave`
- L2515 `payCandidates`
- L2557 `execEffect`
- L3990 `useFree`
- L4008 `playFree`
- L4033 `execMove`
- L4100 `popTop`
- L4119 `faceUpShields`
- L4125 `removeFromShield`
- L4143 `placeOnShield`
- L4167 `putUnder`
- L4184 `setTapped`
- L4192 `moveTo`
- L4201 `putIntoBattle`
- L4221 `lookAtTop`
- L4326 `awakenLink`
- L4357 `unlink`
- L4379 `removeOwnSeals`
- L4414 `soulRaid`
- L4446 `withTargets`
- L4582 `abilityTasks`
- L4596 `triggerFrom`
- L4644 `triggerOthers`
- L4652 `whoMatches`
- L4657 `emit`
- L4910 `random`
- L4916 `shuffle`
- L4931 `topOfDeck`
- L4936 `draw`
- L4969 `deckToGrave`
- L4976 `moveCard`
- L5147 `deckLockedBy`
- L5152 `checkStateBased`
- L5195 `gameOver`
- L5215 `sendUnderToDeckBottom`
- L5230 `avertLossFromHand`
- L5247 `avertLossDestroySelf`
- L5278 `avertLossDestroyOwn`
- L5303 `avertLossUnder`
- L5319 `avertLoss`
- L5344 `name`
- L5352 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:284 · CROSS:286 · HYPERIZE:299 · CANCEL_EFFECT:308 · CONCEDE:318 · MANUAL_MOVE:321 · MANUAL_TAP:332 · MANUAL_DRAW:337 · MANUAL_SHUFFLE:342 · MANUAL_POWER:347 · MANUAL_LOG:352 · NEXT_PHASE:362 · END_TURN:365 · CHARGE_MANA:368 · PLAY_CARD:370 · ATTACK:373 · TAP_ABILITY:375

### runPhase
start:457 · draw:507 · end:517

### exec
phase:1061 · turnSwitch:1065 · effect:1069 · denyTriggers:1088 · confirmOptional:1108 · castSpell:1123 · spellToGrave:1140 · enterBattle:1219 · leave:1487 · commandUnseal:1490 · attackSwap:1493 · attackSwapOrder:1496 · pickTrigger:1509 · abilityEnd:1512 · kirifudash:1515 · attackEnd:1530 · linkRelease:1555 · hyperize:1573 · blockStep:1594 · attackResolve:1614 · battle:1638 · battleWon:1706 · beforeBreak:1710 · breakShields:1718 · shieldTrigger:1857 · orderShieldTriggers:1860

### execLeave
stay:2300 · shedUnder:2302 · underToDeckBottom:2317 · unflip:2327 · shedTop:2336 · seal:2348 · escape:2357 · destroySelf:2367 · forbiddenCores:2370 · faceUpShieldToGrave:2380 · avertCost:2398 · payCards:2431 · destroyOther:2461

### execEffect
draw:2564 · addManaFromDeck:2587 · addShieldFromDeck:2589 · choose:2591 · nextSummonDiscount:2596 · markUsed:2600 · deckTopTo:2605 · revealUntilSameCost:2644 · discardRandom:2665 · destroyDuplicates:2695 · seal:2713 · discardUnder:2717 · optional:2778 · opponentMay:2788 · sBack:2792 · ifChosen:2802 · repeat:2807 · chooseDest:2822 · revealTopAll:2841 · revealUntil:2868 · attachGear:2900 · buzzRenda:2930 · upToTimes:2959 · magibomber:2969 · manual:3001 · extraTurn:3013 · skipRestOfTurn:3017 · chooseName:3026 · useOnce:3046 · zoneGate:3051 · dSwitchFlip:3053 · winGame:3059 · breakShields:3063 · selfAction:3066 · turnStatic:3117 · playFree:3135 · flipSelf:3139 · destroyTopCard:3159 · splitFate:3174 · castSelfTwin:3205 · castOwnTwin:3210 · atTurnEnd:3228 · useAbilityOf:3241 · godLink:3274 · godUnlink:3289 · swapGraveMana:3307 · shieldForce:3316 · dynamo:3332 · shieldPlus:3342 · handPlay:3384 · revealTopUse:3414 · ninjaChange:3445 · grSummon:3464 · afterAttack:3475 · chooseNumber:3483 · lookAtHand:3493 · tapOrUntap:3498 · fight:3516 · fightPair:3524 · gachinko:3561 · flipShieldFace:3581 · conditional:3587 · chooseOne:3592 · lookAtTop:3615 · powerMod:3617 · grantKeyword:3635 · move:3655 · bounce:3658 · toHand:3659 · shieldToHand:3660 · graveyardToHand:3661 · toMana:3662 · toGraveyard:3663 · toShield:3664 · toDeckBottom:3665 · toDeckTop:3666 · putIntoBattle:3667 · destroy:3669 · tap:3673 · untap:3675 · putSelfIntoBattle:3682 · shuffleDeck:3689 · graveToDeckBottom:3696 · keepOneEachToDeck:3719 · graveyardToDeck:3764 · refreshHandShields:3794 · underOrShieldPile:3825 · peekTopUse:3873 · revealTopCard:3908 · playRevealed:3930 · soulRaid:3944 · removeOwnSeals:3946 · awakenLink:3948 · shieldGamble:3951 · playFromHandFree:3971

### execMove
battle:4053 · under:4061 · deckTop:4064 · deckBottom:4076 · shieldTop:4078

### emit
CARD_DRAWN:4663 · CREATURE_SUMMONED:4668 · CREATURE_DESTROYED:4743 · CARD_MOVED:4768 · CREATURE_LEFT:4782 · ATTACK_DECLARED:4793 · CREATURE_TAPPED:4803 · SHIELD_LEFT:4810 · UNDER_LEFT:4822 · CARD_TARGETED:4829 · BLOCKED:4832 · BATTLE_WON:4837 · TURN_STARTED:4850 · TURN_ENDED:4853 · BROKE_SHIELDS:4856 · SHIELD_BROKEN:4860 · SHIELD_ADDED:4865 · CARD_DISCARDED:4869 · CARD_PLAYED:4887 · SPELL_CAST:4894

