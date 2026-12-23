---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10905行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L122 **export** interface `ApplyResult`
- L127 **export** fn `applyAction`
- L131 fn `applyOne`
- L146 **export** class `IllegalAction`
- L148 interface `Response`
- L221 **export** fn `describeTrigger`
- L231 **export** interface `PendingEffectItem`
- L243 **export** fn `pendingEffectList`
- L269 fn `civAssignable`
- L286 fn `bindSubjectFilters`
- L320 fn `bindCondition`
- L327 fn `bindEvent`
- L363 fn `bindChosen`
- L372 **export** class `Ctx`
- L10900 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L782 `chargeMana`
- L795 `auraAttached`
- L805 `playCard`
- L920 `picksOwnShields`
- L926 `playAlt`
- L946 `payAlt`
- L1036 `battleBonus`
- L1055 `attack`
- L1093 `respond`
- L1116 `run`
- L1152 `insertFront`
- L1156 `flushTriggers`
- L1177 `faceDownUntapped`
- L1181 `offerHandTriggers`
- L1238 `pickManaToUntap`
- L1254 `gateCandidates`
- L1261 `gateReady`
- L1271 `fireZoneGates`
- L1287 `execZoneGate`
- L1330 `addTrigger`
- L1335 `execPickTrigger`
- L1361 `takeResponse`
- L1368 `holdDiscard`
- L1381 `noteUse`
- L1386 `effectTasks`
- L1391 `exec`
- L3152 `hasShieldTrigger`
- L3158 `execShieldTrigger`
- L3218 `spellTriggerGranted`
- L3225 `chosenCount`
- L3232 `conditionalTrigger`
- L3241 `execAttackSwap`
- L3325 `carryAttackCount`
- L3334 `stackFromBattle`
- L3365 `execCommandUnseal`
- L3422 `finalField`
- L3428 `sealsLocked`
- L3437 `sealCard`
- L3456 `afterSealRemoved`
- L3484 `crossGear`
- L3491 `godLinkHeads`
- L3510 `linkGod`
- L3521 `checkForcedAttack`
- L3527 `gearFromUnder`
- L3544 `godHead`
- L3548 `execLeave`
- L4073 `payCandidates`
- L4135 `discardingPlayer`
- L4141 `execEffect`
- L8592 `useFree`
- L8639 `playFree`
- L8675 `becomeTopCreature`
- L8694 `execMove`
- L8836 `popTop`
- L8859 `faceUpShields`
- L8865 `removeFromShield`
- L8883 `placeOnShield`
- L8906 `putUnder`
- L8934 `deckLookReplaced`
- L8941 `underPlaced`
- L8947 `fireHyperspatialTriggers`
- L8962 `setTapped`
- L8971 `moveTo`
- L8981 `putEvolutionFree`
- L9028 `evolveTask`
- L9032 `putIntoBattle`
- L9054 `lookAtTop`
- L9222 `awakenLink`
- L9266 `equipEvolveLink`
- L9302 `splitGodLink`
- L9314 `unlink`
- L9336 `removeOwnSeals`
- L9371 `soulRaid`
- L9404 `stacked`
- L9412 `withTargets`
- L9610 `abilityTasks`
- L9626 `fireElementEntered`
- L9636 `doublesLeave`
- L9643 `turnTriggers`
- L9653 `superTriggerLocked`
- L9657 `triggerFrom`
- L9728 `addSimultaneousSubject`
- L9740 `untapCreature`
- L9756 `graveWatchers`
- L9760 `awake`
- L9765 `triggerOthers`
- L9773 `whoMatches`
- L9778 `emit`
- L10168 `random`
- L10174 `shuffle`
- L10189 `topOfDeck`
- L10194 `draw`
- L10256 `deckToGrave`
- L10266 `shieldStays`
- L10270 `moveCard`
- L10591 `deckLockedBy`
- L10596 `checkStateBased`
- L10661 `gameOver`
- L10687 `sendUnderToDeckBottom`
- L10702 `avertLossFromHand`
- L10725 `avertLossDestroySelf`
- L10780 `avertLossDestroyOwn`
- L10826 `avertLossUnder`
- L10842 `avertLoss`
- L10886 `name`
- L10894 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1394 · elseMana:1398 · costPick:1408 · turnSwitch:1430 · effect:1434 · denyTriggers:1471 · confirmOptional:1491 · castSpell:1511 · spellToGrave:1629 · enterBattle:1834 · leave:2227 · commandUnseal:2235 · attackSwap:2238 · attackSwapOrder:2241 · pickTrigger:2254 · stepTrigger:2257 · abilityEnd:2282 · kirifudash:2285 · attackEnd:2301 · linkRelease:2344 · hyperize:2362 · blockStep:2383 · attackResolve:2414 · directAttack:2443 · battle:2449 · battleWon:2695 · beforeBreak:2699 · breakShields:2711 · shieldTrigger:3129 · orderShieldTriggers:3132

### execLeave
stay:3692 · foeTopParity:3695 · discardSelf:3713 · effects:3716 · flipSource:3719 · foeBreaksShield:3725 · releaseCellToHyper:3729 · tapSource:3742 · tapSelf:3745 · underSource:3748 · millCheck:3751 · shedUnder:3763 · underToDeckBottom:3778 · gearBack:3788 · awakenSelf:3798 · unflip:3801 · shedTop:3815 · seal:3829 · escape:3838 · selfToMana:3848 · destroySelf:3851 · shieldToGrave:3854 · forbiddenCores:3869 · detachGear:3879 · faceUpShieldDown:3884 · faceUpShieldToGrave:3895 · avertCost:3913 · payCards:3946 · destroyOther:3985

### execEffect
draw:4151 · addManaFromDeck:4184 · addShieldFromDeck:4186 · choose:4194 · nextSummonDiscount:4199 · sealSelf:4210 · sealToDeckBottom:4213 · useTopIfNamed:4220 · eachChosen:4235 · openPack:4242 · swapShieldsDeck:4273 · castleToHand:4290 · enterOnCards:4305 · grSideways:4320 · grTopToMana:4327 · drawPerManaCivThenBottom:4334 · drawExtra:4342 · peekTopPlay:4345 · manaThenReveal:4357 · gStrikeUsed:4374 · kingCombine:4377 · gachinkoPlay:4389 · twinSpellsThenEnter:4411 · swapElementMana:4433 · markUsed:4460 · deckTopTo:4465 · revealUntilSameCost:4539 · discardRandom:4561 · discardSwap:4605 · faceDownShieldCards:4631 · topTwoAsShield:4641 · fightEach:4656 · offerTrigger:4667 · payTopCard:4670 · paidSummon:4702 · searchEvolveOntoSource:4757 · revealTopMulticolor:4777 · kingSpellDone:4784 · destroyDuplicates:4788 · seal:4806 · repeatSummonTriggers:4810 · parityLock:4817 · stackTwo:4827 · linkGods:4849 · lockSpellCost:4873 · gachinkoRepeat:4883 · revealDistinctTypes:4916 · markUsed:4937 · lockSpellCiv:4940 · graveAuraByDestroyedCost:4957 · grTopToBottom:4974 · untapFormerUnder:4986 · underRandomToGrave:4990 · discardUnder:5004 · optional:5070 · opponentMay:5080 · sBack:5084 · ifChosen:5095 · repeat:5100 · chooseDest:5138 · revealTopAll:5158 · revealUntil:5185 · revealPairByDiscard:5249 · returnThisSpell:5259 · soulRelease:5262 · winIfLastUnder:5280 · extraTurnPerTop:5288 · moveUnderMany:5295 · revealTopLure:5331 · markCreature:5359 · swapShieldDeckTop:5363 · splitPiles:5390 · raceTopThree:5414 · tuckUnder:5444 · flipAll:5461 · flipChosenPsychic:5472 · lockCostOfChosen:5487 · hyperPerChosenCost:5498 · equipChosenWeapon:5503 · attachGear:5528 · buzzRenda:5558 · upToTimes:5598 · magibomber:5608 · attachSelfToAttacker:5642 · lookAttachAura:5647 · grPerOtherAura:5683 · moveAura:5692 · grPerExcess:5699 · recastSelf:5704 · kirikoSpells:5717 · jojoMax:5757 · magiFight:5765 · auraFromGrave:5771 · blockedFoeDown:5777 · revealUntilDestroySmaller:5782 · tapManaQuake:5793 · revealFoePickBury:5817 · budgetPutFromManaGrave:5832 · revealAllRacePutOne:5856 · holdInHyperspatial:5881 · returnHeld:5886 · equipFromHyper:5894 · chooseRace:5920 · revealSpellsUnderSelf:5942 · castSpellUnderSelf:5954 · sabakiZ:5972 · tamaseedsBecomeCreatures:5978 · zeronLink:5981 · zeronBirth:5990 · zeroFoePower:6004 · civBury:6007 · buryOrdered:6032 · voidChoice:6047 · voidPut:6083 · crossSelf:6096 · mustAttackDestroy:6098 · underShield:6105 · crossToEvent:6123 · recross:6127 · yobinionFor:6142 · evolveOntoSelf:6153 · launcherE:6180 · returnBattlers:6211 · stripAllUnder:6217 · shuffleShields:6227 · returnUnderOfChosen:6239 · deckUnderChosen:6249 · thrillingThree:6262 · lockAllBut:6270 · manual:6288 · extraTurn:6300 · foeTopCost:6307 · addRaceTurn:6316 · ifTopAll:6327 · flipAnyOwn:6334 · chosenOnTop:6345 · skipRestOfTurn:6350 · ownerTopOrBottom:6359 · chooseName:6372 · useOnce:6392 · zoneGate:6397 · dSwitchFlip:6399 · janken:6405 · evolvePerOwn:6444 · drawByIllustrator:6461 · putPerOwnCost:6475 · winGame:6484 · breakShields:6488 · selfAction:6491 · turnStatic:6555 · unlinkGod:6584 · playFree:6603 · cancelAttack:6622 · flipSelf:6632 · destroyTopCard:6656 · skipBattle:6674 · swapHandMana:6677 · redrawHand:6689 · splitFate:6699 · castSelfTwin:6730 · castOwnTwin:6735 · atNextTurnStart:6754 · atTurnEnd:6755 · useAbilityOf:6759 · godLink:6804 · godUnlink:6819 · swapGraveMana:6830 · shieldForce:6839 · dynamo:6855 · shieldPlus:6866 · handPlay:6908 · revealTopUse:6944 · ninjaChange:7034 · payMana:7054 · nextUseDiscount:7066 · reorderGr:7069 · peekTopVivid:7082 · auraFromMana:7100 · gatherAuras:7114 · moveAuraToOtherGr:7115 · destroyHostAfterBlock:7135 · revealDistinctRaces:7144 · chooseUntap:7164 · countOlUse:7177 · grSummon:7185 · afterAttack:7196 · unlockHyper:7204 · drawWhenDestroyed:7209 · protectBelowChosen:7213 · ownerChoose:7220 · deckSpellDuel:7232 · stealSpells:7261 · noUntapWhileSource:7283 · pickEachCivFromGrave:7288 · revealMatching:7308 · doubleNextEnterTrigger:7333 · borrowAbilities:7336 · bottomThenEvolveSelf:7344 · skipNextUntap:7354 · shuffleElement:7361 · chooseNumber:7374 · numberFromChosen:7384 · lookAtHand:7389 · tapOrUntap:7394 · millFoeUntilCreature:7412 · civPick:7434 · echoFoeHand:7469 · popcorn:7499 · duelistLink:7524 · foeManaZero:7552 · breakAllButChosen:7555 · markLeaveIfAttacked:7561 · openToAttack:7564 · lockPair:7567 · bottomAndRevive:7574 · revealPerHit:7591 · holdTappedBySource:7598 · unblockedDynamoBreak:7601 · revealSpellToCast:7605 · foePicksMyHand:7622 · deckSameNameForChosen:7634 · colorlessExtraBreak:7639 · revealPick:7646 · handUnderCreature:7676 · formerAurasToHand:7690 · grPickSummon:7693 · formerUnderToHand:7712 · foeBuryFaceUp:7716 · putDragheartCreature:7735 · announce:7751 · loseGame:7754 · putSelfFromHand:7757 · fight:7760 · fightPair:7769 · gachinko:7806 · flipShieldFace:7834 · destroyAttackTarget:7840 · uncrossAll:7845 · millDestroyCheaper:7849 · crossFormerGears:7858 · askDiscardShield:7865 · swapBlocker:7874 · gearAndHost:7882 · forceBlock:7892 · conditional:7901 · chooseOne:7906 · lookAtTop:7940 · pickAttackTarget:7943 · redirectAttack:7959 · putSelfOnto:7974 · becomeChosen:7987 · lockAttackUpToChosenCost:7996 · enterFromGrave:8003 · castManaTwins:8006 · mekuraidDone:8042 · powerMod:8048 · grantKeyword:8071 · move:8097 · foeTappedToPile:8103 · millUntil:8109 · ownerSacrifice:8119 · bounce:8124 · toHand:8125 · shieldToHand:8126 · graveyardToHand:8127 · toMana:8128 · toGraveyard:8129 · toShield:8130 · toDeckBottom:8131 · toDeckTop:8132 · putIntoBattle:8133 · destroy:8135 · ignoreStayThisTurn:8146 · tap:8149 · untap:8156 · turnFaceDown:8163 · putSelfIntoBattle:8168 · warpSummon:8175 · shuffleDeck:8187 · graveToDeckBottom:8194 · keepOneEachToDeck:8217 · graveyardToDeck:8268 · refreshHandShields:8299 · selfUnder:8330 · underOrShieldPile:8343 · revealTopUseOr:8391 · peekTopUse:8408 · powerPerTop:8443 · revealTopCard:8450 · playRevealed:8512 · soulRaid:8536 · removeOwnSeals:8538 · equipEvolveLink:8540 · awakenLink:8543 · shieldGamble:8546 · playFromHandFree:8566

### execMove
abyss:8739 · battle:8748 · under:8768 · deckTop:8771 · deckBottom:8783 · shieldTop:8785

### emit
CARD_DRAWN:9784 · CREATURE_SUMMONED:9790 · CREATURE_DESTROYED:9884 · CARD_MOVED:9935 · CREATURE_LEFT:9975 · ATTACK_DECLARED:9987 · CREATURE_TAPPED:10018 · SHIELD_LEFT:10033 · UNDER_LEFT:10048 · CARD_TARGETED:10055 · BLOCKED:10062 · BATTLE_WON:10071 · TURN_STARTED:10088 · TURN_ENDED:10091 · BROKE_SHIELDS:10094 · SHIELD_BROKEN:10102 · SHIELD_ADDED:10107 · CARD_DISCARDED:10114 · CARD_PLAYED:10141 · SPELL_CAST:10151

