---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/engine.ts（5491行）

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
- L269 **export** class `Ctx`
- L5486 **export** fn `cancelableSource`

## メソッド

- L282 `handle`
- L397 `manualMoveByRule`
- L431 `manual`
- L439 `nextPhase`
- L446 `enterPhase`
- L452 `runPhase`
- L556 `turnSwitch`
- L595 `chargeMana`
- L608 `playCard`
- L700 `playAlt`
- L715 `payAlt`
- L775 `battleBonus`
- L789 `attack`
- L815 `respond`
- L838 `run`
- L873 `insertFront`
- L877 `flushTriggers`
- L898 `offerHandTriggers`
- L946 `pickManaToUntap`
- L962 `gateCandidates`
- L969 `gateReady`
- L979 `fireZoneGates`
- L995 `execZoneGate`
- L1038 `addTrigger`
- L1043 `execPickTrigger`
- L1067 `takeResponse`
- L1073 `effectTasks`
- L1078 `exec`
- L1934 `execShieldTrigger`
- L1988 `spellTriggerGranted`
- L1995 `conditionalTrigger`
- L2001 `execAttackSwap`
- L2083 `stackFromBattle`
- L2114 `execCommandUnseal`
- L2171 `finalField`
- L2177 `sealsLocked`
- L2185 `sealCard`
- L2204 `afterSealRemoved`
- L2227 `crossGear`
- L2234 `godLinkHeads`
- L2250 `linkGod`
- L2260 `checkForcedAttack`
- L2265 `execLeave`
- L2598 `payCandidates`
- L2641 `execEffect`
- L4108 `useFree`
- L4131 `playFree`
- L4156 `execMove`
- L4225 `popTop`
- L4244 `faceUpShields`
- L4250 `removeFromShield`
- L4268 `placeOnShield`
- L4292 `putUnder`
- L4309 `setTapped`
- L4317 `moveTo`
- L4326 `putIntoBattle`
- L4346 `lookAtTop`
- L4451 `awakenLink`
- L4482 `unlink`
- L4504 `removeOwnSeals`
- L4539 `soulRaid`
- L4571 `withTargets`
- L4709 `abilityTasks`
- L4723 `triggerFrom`
- L4771 `triggerOthers`
- L4779 `whoMatches`
- L4784 `emit`
- L5038 `random`
- L5044 `shuffle`
- L5059 `topOfDeck`
- L5064 `draw`
- L5097 `deckToGrave`
- L5104 `moveCard`
- L5275 `deckLockedBy`
- L5280 `checkStateBased`
- L5323 `gameOver`
- L5343 `sendUnderToDeckBottom`
- L5358 `avertLossFromHand`
- L5375 `avertLossDestroySelf`
- L5406 `avertLossDestroyOwn`
- L5431 `avertLossUnder`
- L5447 `avertLoss`
- L5472 `name`
- L5480 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:286 · CROSS:288 · HYPERIZE:301 · CANCEL_EFFECT:310 · CONCEDE:320 · MANUAL_MOVE:323 · MANUAL_TAP:334 · MANUAL_DRAW:339 · MANUAL_SHUFFLE:344 · MANUAL_POWER:349 · MANUAL_LOG:354 · NEXT_PHASE:364 · END_TURN:367 · CHARGE_MANA:370 · PLAY_CARD:372 · ATTACK:375 · TAP_ABILITY:377

### runPhase
start:459 · draw:509 · end:519

### exec
phase:1081 · turnSwitch:1085 · effect:1089 · denyTriggers:1108 · confirmOptional:1128 · castSpell:1145 · spellToGrave:1162 · enterBattle:1241 · leave:1529 · commandUnseal:1532 · attackSwap:1535 · attackSwapOrder:1538 · pickTrigger:1551 · stepTrigger:1554 · abilityEnd:1566 · kirifudash:1569 · attackEnd:1584 · linkRelease:1609 · hyperize:1627 · blockStep:1648 · attackResolve:1668 · battle:1692 · battleWon:1760 · beforeBreak:1764 · breakShields:1772 · shieldTrigger:1912 · orderShieldTriggers:1915

### execLeave
stay:2368 · shedUnder:2370 · underToDeckBottom:2385 · unflip:2395 · shedTop:2404 · seal:2416 · escape:2425 · destroySelf:2435 · shieldToGrave:2438 · forbiddenCores:2453 · faceUpShieldToGrave:2463 · avertCost:2481 · payCards:2514 · destroyOther:2544

### execEffect
draw:2648 · addManaFromDeck:2671 · addShieldFromDeck:2673 · choose:2675 · nextSummonDiscount:2680 · markUsed:2684 · deckTopTo:2689 · revealUntilSameCost:2728 · discardRandom:2749 · destroyDuplicates:2779 · seal:2797 · discardUnder:2801 · optional:2862 · opponentMay:2872 · sBack:2876 · ifChosen:2887 · repeat:2892 · chooseDest:2915 · revealTopAll:2934 · revealUntil:2961 · attachGear:2993 · buzzRenda:3023 · upToTimes:3052 · magibomber:3062 · manual:3094 · extraTurn:3106 · skipRestOfTurn:3110 · chooseName:3119 · useOnce:3139 · zoneGate:3144 · dSwitchFlip:3146 · winGame:3152 · breakShields:3156 · selfAction:3159 · turnStatic:3216 · playFree:3234 · cancelAttack:3238 · flipSelf:3245 · destroyTopCard:3265 · splitFate:3280 · castSelfTwin:3311 · castOwnTwin:3316 · atTurnEnd:3334 · useAbilityOf:3347 · godLink:3380 · godUnlink:3395 · swapGraveMana:3413 · shieldForce:3422 · dynamo:3438 · shieldPlus:3448 · handPlay:3490 · revealTopUse:3521 · ninjaChange:3552 · payMana:3572 · grSummon:3582 · afterAttack:3593 · chooseNumber:3601 · lookAtHand:3611 · tapOrUntap:3616 · fight:3634 · fightPair:3642 · gachinko:3679 · flipShieldFace:3699 · conditional:3705 · chooseOne:3710 · lookAtTop:3733 · powerMod:3735 · grantKeyword:3753 · move:3773 · bounce:3776 · toHand:3777 · shieldToHand:3778 · graveyardToHand:3779 · toMana:3780 · toGraveyard:3781 · toShield:3782 · toDeckBottom:3783 · toDeckTop:3784 · putIntoBattle:3785 · destroy:3787 · tap:3791 · untap:3793 · putSelfIntoBattle:3800 · shuffleDeck:3807 · graveToDeckBottom:3814 · keepOneEachToDeck:3837 · graveyardToDeck:3882 · refreshHandShields:3912 · underOrShieldPile:3943 · peekTopUse:3991 · revealTopCard:4026 · playRevealed:4048 · soulRaid:4062 · removeOwnSeals:4064 · awakenLink:4066 · shieldGamble:4069 · playFromHandFree:4089

### execMove
battle:4176 · under:4186 · deckTop:4189 · deckBottom:4201 · shieldTop:4203

### emit
CARD_DRAWN:4790 · CREATURE_SUMMONED:4795 · CREATURE_DESTROYED:4870 · CARD_MOVED:4895 · CREATURE_LEFT:4909 · ATTACK_DECLARED:4921 · CREATURE_TAPPED:4931 · SHIELD_LEFT:4938 · UNDER_LEFT:4950 · CARD_TARGETED:4957 · BLOCKED:4960 · BATTLE_WON:4965 · TURN_STARTED:4978 · TURN_ENDED:4981 · BROKE_SHIELDS:4984 · SHIELD_BROKEN:4988 · SHIELD_ADDED:4993 · CARD_DISCARDED:4997 · CARD_PLAYED:5015 · SPELL_CAST:5022

