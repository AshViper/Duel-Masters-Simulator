---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（8642行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L115 **export** interface `ApplyResult`
- L120 **export** fn `applyAction`
- L124 fn `applyOne`
- L139 **export** class `IllegalAction`
- L141 interface `Response`
- L205 **export** fn `describeTrigger`
- L215 **export** interface `PendingEffectItem`
- L227 **export** fn `pendingEffectList`
- L253 fn `civAssignable`
- L270 fn `bindSubjectFilters`
- L302 fn `bindCondition`
- L309 fn `bindEvent`
- L338 **export** class `Ctx`
- L8637 **export** fn `cancelableSource`

## メソッド

- L351 `handle`
- L466 `manualMoveByRule`
- L506 `manual`
- L514 `nextPhase`
- L521 `enterPhase`
- L527 `runPhase`
- L673 `turnSwitch`
- L727 `chargeMana`
- L740 `playCard`
- L847 `spendNextUse`
- L850 `picksOwnShields`
- L856 `playAlt`
- L876 `payAlt`
- L950 `battleBonus`
- L967 `attack`
- L997 `respond`
- L1020 `run`
- L1056 `insertFront`
- L1060 `flushTriggers`
- L1081 `faceDownUntapped`
- L1085 `offerHandTriggers`
- L1136 `pickManaToUntap`
- L1152 `gateCandidates`
- L1159 `gateReady`
- L1169 `fireZoneGates`
- L1185 `execZoneGate`
- L1228 `addTrigger`
- L1233 `execPickTrigger`
- L1259 `takeResponse`
- L1265 `effectTasks`
- L1270 `exec`
- L2562 `hasShieldTrigger`
- L2567 `execShieldTrigger`
- L2625 `spellTriggerGranted`
- L2632 `chosenCount`
- L2639 `conditionalTrigger`
- L2647 `execAttackSwap`
- L2728 `carryAttackCount`
- L2737 `stackFromBattle`
- L2768 `execCommandUnseal`
- L2825 `finalField`
- L2831 `sealsLocked`
- L2839 `sealCard`
- L2858 `afterSealRemoved`
- L2886 `crossGear`
- L2893 `godLinkHeads`
- L2910 `linkGod`
- L2920 `checkForcedAttack`
- L2925 `execLeave`
- L3327 `payCandidates`
- L3374 `execEffect`
- L6622 `useFree`
- L6669 `playFree`
- L6707 `execMove`
- L6843 `popTop`
- L6866 `faceUpShields`
- L6872 `removeFromShield`
- L6890 `placeOnShield`
- L6913 `putUnder`
- L6939 `deckLookReplaced`
- L6946 `underPlaced`
- L6952 `fireHyperspatialTriggers`
- L6967 `setTapped`
- L6975 `moveTo`
- L6985 `putEvolutionFree`
- L7032 `evolveTask`
- L7036 `putIntoBattle`
- L7058 `lookAtTop`
- L7214 `awakenLink`
- L7249 `equipEvolveLink`
- L7284 `unlink`
- L7306 `removeOwnSeals`
- L7341 `soulRaid`
- L7374 `withTargets`
- L7548 `abilityTasks`
- L7564 `fireElementEntered`
- L7574 `triggerFrom`
- L7629 `addSimultaneousSubject`
- L7641 `untapCreature`
- L7657 `graveWatchers`
- L7661 `awake`
- L7666 `triggerOthers`
- L7674 `whoMatches`
- L7679 `emit`
- L8038 `random`
- L8044 `shuffle`
- L8059 `topOfDeck`
- L8064 `draw`
- L8113 `deckToGrave`
- L8123 `shieldStays`
- L8127 `moveCard`
- L8367 `deckLockedBy`
- L8372 `checkStateBased`
- L8428 `gameOver`
- L8448 `sendUnderToDeckBottom`
- L8463 `avertLossFromHand`
- L8480 `avertLossDestroySelf`
- L8517 `avertLossDestroyOwn`
- L8563 `avertLossUnder`
- L8579 `avertLoss`
- L8623 `name`
- L8631 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:355 · CROSS:357 · HYPERIZE:370 · CANCEL_EFFECT:379 · CONCEDE:389 · MANUAL_MOVE:392 · MANUAL_TAP:403 · MANUAL_DRAW:408 · MANUAL_SHUFFLE:413 · MANUAL_POWER:418 · MANUAL_LOG:423 · NEXT_PHASE:433 · END_TURN:436 · CHARGE_MANA:439 · PLAY_CARD:441 · ATTACK:444 · TAP_ABILITY:446

### runPhase
start:534 · draw:618 · end:628

### exec
phase:1273 · elseMana:1277 · costPick:1287 · turnSwitch:1309 · effect:1313 · denyTriggers:1334 · confirmOptional:1354 · castSpell:1374 · spellToGrave:1467 · enterBattle:1633 · leave:1979 · commandUnseal:1982 · attackSwap:1985 · attackSwapOrder:1988 · pickTrigger:2001 · stepTrigger:2004 · abilityEnd:2029 · kirifudash:2032 · attackEnd:2048 · linkRelease:2085 · hyperize:2103 · blockStep:2124 · attackResolve:2152 · battle:2178 · battleWon:2302 · beforeBreak:2306 · breakShields:2314 · shieldTrigger:2539 · orderShieldTriggers:2542

### execLeave
stay:3030 · flipSource:3032 · tapSelf:3038 · millCheck:3041 · shedUnder:3053 · underToDeckBottom:3068 · gearBack:3078 · awakenSelf:3088 · unflip:3091 · shedTop:3100 · seal:3114 · escape:3123 · selfToMana:3133 · destroySelf:3136 · shieldToGrave:3139 · forbiddenCores:3154 · detachGear:3164 · faceUpShieldDown:3169 · faceUpShieldToGrave:3180 · avertCost:3198 · payCards:3231 · destroyOther:3268

### execEffect
draw:3381 · addManaFromDeck:3414 · addShieldFromDeck:3416 · choose:3424 · nextSummonDiscount:3429 · sealSelf:3433 · drawPerManaCivThenBottom:3436 · drawExtra:3444 · peekTopPlay:3447 · manaThenReveal:3459 · gStrikeUsed:3476 · kingCombine:3479 · gachinkoPlay:3491 · twinSpellsThenEnter:3512 · swapElementMana:3534 · markUsed:3561 · deckTopTo:3566 · revealUntilSameCost:3625 · discardRandom:3647 · destroyDuplicates:3682 · seal:3700 · repeatSummonTriggers:3704 · parityLock:3711 · stackTwo:3721 · linkGods:3743 · lockSpellCost:3767 · gachinkoRepeat:3777 · revealDistinctTypes:3801 · markUsed:3822 · lockSpellCiv:3825 · untapFormerUnder:3836 · underRandomToGrave:3840 · discardUnder:3854 · optional:3915 · opponentMay:3925 · sBack:3929 · ifChosen:3940 · repeat:3945 · chooseDest:3970 · revealTopAll:3990 · revealUntil:4017 · revealPairByDiscard:4063 · returnThisSpell:4073 · soulRelease:4076 · winIfLastUnder:4094 · extraTurnPerTop:4102 · moveUnderMany:4109 · revealTopLure:4145 · markCreature:4173 · swapShieldDeckTop:4177 · splitPiles:4204 · raceTopThree:4228 · tuckUnder:4258 · flipAll:4275 · flipChosenPsychic:4285 · lockCostOfChosen:4300 · hyperPerChosenCost:4311 · equipChosenWeapon:4316 · attachGear:4341 · buzzRenda:4371 · upToTimes:4411 · magibomber:4421 · attachSelfToAttacker:4455 · lookAttachAura:4460 · grPerOtherAura:4496 · moveAura:4505 · grPerExcess:4511 · recastSelf:4516 · kirikoSpells:4522 · jojoMax:4562 · magiFight:4570 · auraFromGrave:4576 · civBury:4581 · buryOrdered:4606 · voidChoice:4621 · voidPut:4657 · crossSelf:4670 · mustAttackDestroy:4672 · underShield:4679 · crossToEvent:4690 · recross:4694 · yobinionFor:4709 · evolveOntoSelf:4720 · launcherE:4747 · lockAllBut:4772 · manual:4790 · extraTurn:4802 · skipRestOfTurn:4807 · ownerTopOrBottom:4816 · chooseName:4829 · useOnce:4849 · zoneGate:4854 · dSwitchFlip:4856 · winGame:4862 · breakShields:4866 · selfAction:4869 · turnStatic:4926 · playFree:4954 · cancelAttack:4971 · flipSelf:4978 · destroyTopCard:5001 · splitFate:5016 · castSelfTwin:5047 · castOwnTwin:5052 · atNextTurnStart:5071 · atTurnEnd:5072 · useAbilityOf:5085 · godLink:5123 · godUnlink:5138 · swapGraveMana:5156 · shieldForce:5165 · dynamo:5181 · shieldPlus:5191 · handPlay:5233 · revealTopUse:5269 · ninjaChange:5359 · payMana:5379 · nextUseDiscount:5390 · reorderGr:5393 · peekTopVivid:5406 · auraFromMana:5424 · gatherAuras:5438 · moveAuraToOtherGr:5439 · destroyHostAfterBlock:5459 · revealDistinctRaces:5468 · chooseUntap:5488 · countOlUse:5501 · grSummon:5509 · afterAttack:5520 · unlockHyper:5528 · drawWhenDestroyed:5533 · protectBelowChosen:5537 · ownerChoose:5544 · deckSpellDuel:5556 · stealSpells:5585 · skipNextUntap:5607 · shuffleElement:5610 · chooseNumber:5623 · lookAtHand:5633 · tapOrUntap:5638 · millFoeUntilCreature:5656 · civPick:5678 · echoFoeHand:5713 · popcorn:5743 · duelistLink:5768 · foeManaZero:5796 · breakAllButChosen:5799 · markLeaveIfAttacked:5805 · bottomAndRevive:5808 · colorlessExtraBreak:5825 · revealPick:5832 · handUnderCreature:5861 · formerUnderToHand:5875 · foeBuryFaceUp:5878 · loseGame:5897 · putSelfFromHand:5900 · fight:5903 · fightPair:5911 · gachinko:5948 · flipShieldFace:5974 · forceBlock:5980 · conditional:5984 · chooseOne:5989 · lookAtTop:6022 · pickAttackTarget:6025 · redirectAttack:6041 · putSelfOnto:6056 · becomeChosen:6069 · lockAttackUpToChosenCost:6078 · enterFromGrave:6085 · castManaTwins:6088 · mekuraidDone:6124 · powerMod:6130 · grantKeyword:6151 · move:6171 · ownerSacrifice:6173 · bounce:6178 · toHand:6179 · shieldToHand:6180 · graveyardToHand:6181 · toMana:6182 · toGraveyard:6183 · toShield:6184 · toDeckBottom:6185 · toDeckTop:6186 · putIntoBattle:6187 · destroy:6189 · tap:6197 · untap:6203 · turnFaceDown:6210 · putSelfIntoBattle:6215 · warpSummon:6222 · shuffleDeck:6234 · graveToDeckBottom:6241 · keepOneEachToDeck:6264 · graveyardToDeck:6315 · refreshHandShields:6345 · selfUnder:6376 · underOrShieldPile:6389 · revealTopUseOr:6437 · peekTopUse:6454 · revealTopCard:6489 · playRevealed:6546 · soulRaid:6569 · removeOwnSeals:6571 · equipEvolveLink:6573 · awakenLink:6576 · shieldGamble:6579 · playFromHandFree:6599

### execMove
abyss:6752 · battle:6761 · under:6779 · deckTop:6782 · deckBottom:6794 · shieldTop:6796

### emit
CARD_DRAWN:7685 · CREATURE_SUMMONED:7691 · CREATURE_DESTROYED:7783 · CARD_MOVED:7826 · CREATURE_LEFT:7864 · ATTACK_DECLARED:7876 · CREATURE_TAPPED:7901 · SHIELD_LEFT:7912 · UNDER_LEFT:7927 · CARD_TARGETED:7934 · BLOCKED:7941 · BATTLE_WON:7953 · TURN_STARTED:7968 · TURN_ENDED:7971 · BROKE_SHIELDS:7974 · SHIELD_BROKEN:7981 · SHIELD_ADDED:7986 · CARD_DISCARDED:7992 · CARD_PLAYED:8012 · SPELL_CAST:8021

