---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/engine/engine.ts（5940行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L107 **export** interface `ApplyResult`
- L112 **export** fn `applyAction`
- L124 **export** class `IllegalAction`
- L126 interface `Response`
- L181 **export** fn `describeTrigger`
- L191 **export** interface `PendingEffectItem`
- L203 **export** fn `pendingEffectList`
- L229 fn `civAssignable`
- L246 fn `bindSubjectFilters`
- L272 fn `bindCondition`
- L279 fn `bindEvent`
- L300 **export** class `Ctx`
- L5935 **export** fn `cancelableSource`

## メソッド

- L313 `handle`
- L428 `manualMoveByRule`
- L468 `manual`
- L476 `nextPhase`
- L483 `enterPhase`
- L489 `runPhase`
- L593 `turnSwitch`
- L632 `chargeMana`
- L645 `playCard`
- L740 `playAlt`
- L755 `payAlt`
- L818 `battleBonus`
- L832 `attack`
- L858 `respond`
- L881 `run`
- L917 `insertFront`
- L921 `flushTriggers`
- L942 `offerHandTriggers`
- L990 `pickManaToUntap`
- L1006 `gateCandidates`
- L1013 `gateReady`
- L1023 `fireZoneGates`
- L1039 `execZoneGate`
- L1082 `addTrigger`
- L1087 `execPickTrigger`
- L1113 `takeResponse`
- L1119 `effectTasks`
- L1124 `exec`
- L2034 `hasShieldTrigger`
- L2039 `execShieldTrigger`
- L2093 `spellTriggerGranted`
- L2100 `chosenCount`
- L2107 `conditionalTrigger`
- L2115 `execAttackSwap`
- L2195 `carryAttackCount`
- L2204 `stackFromBattle`
- L2235 `execCommandUnseal`
- L2292 `finalField`
- L2298 `sealsLocked`
- L2306 `sealCard`
- L2325 `afterSealRemoved`
- L2352 `crossGear`
- L2359 `godLinkHeads`
- L2375 `linkGod`
- L2385 `checkForcedAttack`
- L2390 `execLeave`
- L2735 `payCandidates`
- L2778 `execEffect`
- L4328 `useFree`
- L4375 `playFree`
- L4405 `execMove`
- L4520 `popTop`
- L4539 `faceUpShields`
- L4545 `removeFromShield`
- L4563 `placeOnShield`
- L4587 `putUnder`
- L4605 `underPlaced`
- L4611 `fireHyperspatialTriggers`
- L4626 `setTapped`
- L4634 `moveTo`
- L4644 `putEvolutionFree`
- L4691 `evolveTask`
- L4695 `putIntoBattle`
- L4717 `lookAtTop`
- L4861 `awakenLink`
- L4893 `unlink`
- L4915 `removeOwnSeals`
- L4950 `soulRaid`
- L4983 `withTargets`
- L5121 `abilityTasks`
- L5136 `fireElementEntered`
- L5146 `triggerFrom`
- L5201 `addSimultaneousSubject`
- L5212 `triggerOthers`
- L5220 `whoMatches`
- L5225 `emit`
- L5484 `random`
- L5490 `shuffle`
- L5505 `topOfDeck`
- L5510 `draw`
- L5543 `deckToGrave`
- L5550 `moveCard`
- L5722 `deckLockedBy`
- L5727 `checkStateBased`
- L5772 `gameOver`
- L5792 `sendUnderToDeckBottom`
- L5807 `avertLossFromHand`
- L5824 `avertLossDestroySelf`
- L5855 `avertLossDestroyOwn`
- L5880 `avertLossUnder`
- L5896 `avertLoss`
- L5921 `name`
- L5929 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:317 · CROSS:319 · HYPERIZE:332 · CANCEL_EFFECT:341 · CONCEDE:351 · MANUAL_MOVE:354 · MANUAL_TAP:365 · MANUAL_DRAW:370 · MANUAL_SHUFFLE:375 · MANUAL_POWER:380 · MANUAL_LOG:385 · NEXT_PHASE:395 · END_TURN:398 · CHARGE_MANA:401 · PLAY_CARD:403 · ATTACK:406 · TAP_ABILITY:408

### runPhase
start:496 · draw:546 · end:556

### exec
phase:1127 · turnSwitch:1131 · effect:1135 · denyTriggers:1154 · confirmOptional:1174 · castSpell:1191 · spellToGrave:1210 · enterBattle:1324 · leave:1616 · commandUnseal:1619 · attackSwap:1622 · attackSwapOrder:1625 · pickTrigger:1638 · stepTrigger:1641 · abilityEnd:1666 · kirifudash:1669 · attackEnd:1684 · linkRelease:1709 · hyperize:1727 · blockStep:1748 · attackResolve:1768 · battle:1792 · battleWon:1860 · beforeBreak:1864 · breakShields:1872 · shieldTrigger:2011 · orderShieldTriggers:2014

### execLeave
stay:2493 · millCheck:2495 · shedUnder:2507 · underToDeckBottom:2522 · unflip:2532 · shedTop:2541 · seal:2553 · escape:2562 · destroySelf:2572 · shieldToGrave:2575 · forbiddenCores:2590 · faceUpShieldToGrave:2600 · avertCost:2618 · payCards:2651 · destroyOther:2681

### execEffect
draw:2785 · addManaFromDeck:2808 · addShieldFromDeck:2810 · choose:2812 · nextSummonDiscount:2817 · markUsed:2821 · deckTopTo:2826 · revealUntilSameCost:2865 · discardRandom:2886 · destroyDuplicates:2916 · seal:2934 · discardUnder:2938 · optional:2999 · opponentMay:3009 · sBack:3013 · ifChosen:3024 · repeat:3029 · chooseDest:3052 · revealTopAll:3071 · revealUntil:3098 · attachGear:3136 · buzzRenda:3166 · upToTimes:3195 · magibomber:3205 · manual:3237 · extraTurn:3249 · skipRestOfTurn:3253 · chooseName:3262 · useOnce:3282 · zoneGate:3287 · dSwitchFlip:3289 · winGame:3295 · breakShields:3299 · selfAction:3302 · turnStatic:3359 · playFree:3377 · cancelAttack:3394 · flipSelf:3401 · destroyTopCard:3422 · splitFate:3437 · castSelfTwin:3468 · castOwnTwin:3473 · atTurnEnd:3492 · useAbilityOf:3505 · godLink:3538 · godUnlink:3553 · swapGraveMana:3571 · shieldForce:3580 · dynamo:3596 · shieldPlus:3606 · handPlay:3648 · revealTopUse:3679 · ninjaChange:3733 · payMana:3753 · grSummon:3763 · afterAttack:3774 · chooseNumber:3782 · lookAtHand:3792 · tapOrUntap:3797 · fight:3815 · fightPair:3823 · gachinko:3860 · flipShieldFace:3880 · conditional:3886 · chooseOne:3891 · lookAtTop:3914 · powerMod:3916 · grantKeyword:3934 · move:3954 · bounce:3957 · toHand:3958 · shieldToHand:3959 · graveyardToHand:3960 · toMana:3961 · toGraveyard:3962 · toShield:3963 · toDeckBottom:3964 · toDeckTop:3965 · putIntoBattle:3966 · destroy:3968 · tap:3972 · untap:3974 · putSelfIntoBattle:3981 · warpSummon:3988 · shuffleDeck:4000 · graveToDeckBottom:4007 · keepOneEachToDeck:4030 · graveyardToDeck:4075 · refreshHandShields:4105 · underOrShieldPile:4136 · peekTopUse:4184 · revealTopCard:4219 · playRevealed:4263 · soulRaid:4282 · removeOwnSeals:4284 · awakenLink:4286 · shieldGamble:4289 · playFromHandFree:4309

### execMove
battle:4450 · under:4462 · deckTop:4465 · deckBottom:4477 · shieldTop:4479

### emit
CARD_DRAWN:5231 · CREATURE_SUMMONED:5236 · CREATURE_DESTROYED:5312 · CARD_MOVED:5337 · CREATURE_LEFT:5355 · ATTACK_DECLARED:5367 · CREATURE_TAPPED:5377 · SHIELD_LEFT:5384 · UNDER_LEFT:5396 · CARD_TARGETED:5403 · BLOCKED:5406 · BATTLE_WON:5411 · TURN_STARTED:5424 · TURN_ENDED:5427 · BROKE_SHIELDS:5430 · SHIELD_BROKEN:5434 · SHIELD_ADDED:5439 · CARD_DISCARDED:5443 · CARD_PLAYED:5461 · SPELL_CAST:5468

