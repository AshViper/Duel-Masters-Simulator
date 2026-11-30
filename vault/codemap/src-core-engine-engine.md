---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5459行）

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
- L5454 **export** fn `cancelableSource`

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
- L859 `insertFront`
- L863 `flushTriggers`
- L884 `offerHandTriggers`
- L932 `pickManaToUntap`
- L948 `gateCandidates`
- L955 `gateReady`
- L965 `fireZoneGates`
- L981 `execZoneGate`
- L1024 `addTrigger`
- L1029 `execPickTrigger`
- L1052 `takeResponse`
- L1058 `effectTasks`
- L1063 `exec`
- L1907 `execShieldTrigger`
- L1961 `spellTriggerGranted`
- L1968 `conditionalTrigger`
- L1974 `execAttackSwap`
- L2056 `stackFromBattle`
- L2087 `execCommandUnseal`
- L2144 `finalField`
- L2150 `sealsLocked`
- L2158 `sealCard`
- L2177 `afterSealRemoved`
- L2200 `crossGear`
- L2207 `godLinkHeads`
- L2223 `linkGod`
- L2233 `checkForcedAttack`
- L2238 `execLeave`
- L2571 `payCandidates`
- L2614 `execEffect`
- L4081 `useFree`
- L4099 `playFree`
- L4124 `execMove`
- L4193 `popTop`
- L4212 `faceUpShields`
- L4218 `removeFromShield`
- L4236 `placeOnShield`
- L4260 `putUnder`
- L4277 `setTapped`
- L4285 `moveTo`
- L4294 `putIntoBattle`
- L4314 `lookAtTop`
- L4419 `awakenLink`
- L4450 `unlink`
- L4472 `removeOwnSeals`
- L4507 `soulRaid`
- L4539 `withTargets`
- L4677 `abilityTasks`
- L4691 `triggerFrom`
- L4739 `triggerOthers`
- L4747 `whoMatches`
- L4752 `emit`
- L5006 `random`
- L5012 `shuffle`
- L5027 `topOfDeck`
- L5032 `draw`
- L5065 `deckToGrave`
- L5072 `moveCard`
- L5243 `deckLockedBy`
- L5248 `checkStateBased`
- L5291 `gameOver`
- L5311 `sendUnderToDeckBottom`
- L5326 `avertLossFromHand`
- L5343 `avertLossDestroySelf`
- L5374 `avertLossDestroyOwn`
- L5399 `avertLossUnder`
- L5415 `avertLoss`
- L5440 `name`
- L5448 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:286 · CROSS:288 · HYPERIZE:301 · CANCEL_EFFECT:310 · CONCEDE:320 · MANUAL_MOVE:323 · MANUAL_TAP:334 · MANUAL_DRAW:339 · MANUAL_SHUFFLE:344 · MANUAL_POWER:349 · MANUAL_LOG:354 · NEXT_PHASE:364 · END_TURN:367 · CHARGE_MANA:370 · PLAY_CARD:372 · ATTACK:375 · TAP_ABILITY:377

### runPhase
start:459 · draw:509 · end:519

### exec
phase:1066 · turnSwitch:1070 · effect:1074 · denyTriggers:1093 · confirmOptional:1113 · castSpell:1130 · spellToGrave:1147 · enterBattle:1226 · leave:1514 · commandUnseal:1517 · attackSwap:1520 · attackSwapOrder:1523 · pickTrigger:1536 · abilityEnd:1539 · kirifudash:1542 · attackEnd:1557 · linkRelease:1582 · hyperize:1600 · blockStep:1621 · attackResolve:1641 · battle:1665 · battleWon:1733 · beforeBreak:1737 · breakShields:1745 · shieldTrigger:1885 · orderShieldTriggers:1888

### execLeave
stay:2341 · shedUnder:2343 · underToDeckBottom:2358 · unflip:2368 · shedTop:2377 · seal:2389 · escape:2398 · destroySelf:2408 · shieldToGrave:2411 · forbiddenCores:2426 · faceUpShieldToGrave:2436 · avertCost:2454 · payCards:2487 · destroyOther:2517

### execEffect
draw:2621 · addManaFromDeck:2644 · addShieldFromDeck:2646 · choose:2648 · nextSummonDiscount:2653 · markUsed:2657 · deckTopTo:2662 · revealUntilSameCost:2701 · discardRandom:2722 · destroyDuplicates:2752 · seal:2770 · discardUnder:2774 · optional:2835 · opponentMay:2845 · sBack:2849 · ifChosen:2860 · repeat:2865 · chooseDest:2888 · revealTopAll:2907 · revealUntil:2934 · attachGear:2966 · buzzRenda:2996 · upToTimes:3025 · magibomber:3035 · manual:3067 · extraTurn:3079 · skipRestOfTurn:3083 · chooseName:3092 · useOnce:3112 · zoneGate:3117 · dSwitchFlip:3119 · winGame:3125 · breakShields:3129 · selfAction:3132 · turnStatic:3189 · playFree:3207 · cancelAttack:3211 · flipSelf:3218 · destroyTopCard:3238 · splitFate:3253 · castSelfTwin:3284 · castOwnTwin:3289 · atTurnEnd:3307 · useAbilityOf:3320 · godLink:3353 · godUnlink:3368 · swapGraveMana:3386 · shieldForce:3395 · dynamo:3411 · shieldPlus:3421 · handPlay:3463 · revealTopUse:3494 · ninjaChange:3525 · payMana:3545 · grSummon:3555 · afterAttack:3566 · chooseNumber:3574 · lookAtHand:3584 · tapOrUntap:3589 · fight:3607 · fightPair:3615 · gachinko:3652 · flipShieldFace:3672 · conditional:3678 · chooseOne:3683 · lookAtTop:3706 · powerMod:3708 · grantKeyword:3726 · move:3746 · bounce:3749 · toHand:3750 · shieldToHand:3751 · graveyardToHand:3752 · toMana:3753 · toGraveyard:3754 · toShield:3755 · toDeckBottom:3756 · toDeckTop:3757 · putIntoBattle:3758 · destroy:3760 · tap:3764 · untap:3766 · putSelfIntoBattle:3773 · shuffleDeck:3780 · graveToDeckBottom:3787 · keepOneEachToDeck:3810 · graveyardToDeck:3855 · refreshHandShields:3885 · underOrShieldPile:3916 · peekTopUse:3964 · revealTopCard:3999 · playRevealed:4021 · soulRaid:4035 · removeOwnSeals:4037 · awakenLink:4039 · shieldGamble:4042 · playFromHandFree:4062

### execMove
battle:4144 · under:4154 · deckTop:4157 · deckBottom:4169 · shieldTop:4171

### emit
CARD_DRAWN:4758 · CREATURE_SUMMONED:4763 · CREATURE_DESTROYED:4838 · CARD_MOVED:4863 · CREATURE_LEFT:4877 · ATTACK_DECLARED:4889 · CREATURE_TAPPED:4899 · SHIELD_LEFT:4906 · UNDER_LEFT:4918 · CARD_TARGETED:4925 · BLOCKED:4928 · BATTLE_WON:4933 · TURN_STARTED:4946 · TURN_ENDED:4949 · BROKE_SHIELDS:4952 · SHIELD_BROKEN:4956 · SHIELD_ADDED:4961 · CARD_DISCARDED:4965 · CARD_PLAYED:4983 · SPELL_CAST:4990

