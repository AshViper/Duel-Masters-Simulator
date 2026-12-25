---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（10967行）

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
- L324 fn `bindCondition`
- L331 fn `bindEvent`
- L367 fn `bindChosen`
- L376 **export** class `Ctx`
- L10962 **export** fn `cancelableSource`

## メソッド

- L389 `handle`
- L517 `manualMoveByRule`
- L557 `manual`
- L565 `nextPhase`
- L572 `enterPhase`
- L578 `runPhase`
- L727 `turnSwitch`
- L787 `chargeMana`
- L800 `auraAttached`
- L810 `playCard`
- L925 `picksOwnShields`
- L931 `playAlt`
- L951 `payAlt`
- L1041 `battleBonus`
- L1060 `attack`
- L1098 `respond`
- L1121 `run`
- L1157 `insertFront`
- L1161 `flushTriggers`
- L1182 `faceDownUntapped`
- L1186 `offerHandTriggers`
- L1243 `pickManaToUntap`
- L1259 `gateCandidates`
- L1266 `gateReady`
- L1276 `fireZoneGates`
- L1292 `execZoneGate`
- L1335 `addTrigger`
- L1340 `execPickTrigger`
- L1366 `takeResponse`
- L1373 `holdDiscard`
- L1386 `noteUse`
- L1391 `effectTasks`
- L1396 `exec`
- L3164 `hasShieldTrigger`
- L3170 `execShieldTrigger`
- L3230 `spellTriggerGranted`
- L3237 `chosenCount`
- L3244 `conditionalTrigger`
- L3253 `execAttackSwap`
- L3337 `carryAttackCount`
- L3346 `stackFromBattle`
- L3377 `execCommandUnseal`
- L3434 `finalField`
- L3440 `sealsLocked`
- L3449 `sealCard`
- L3468 `afterSealRemoved`
- L3496 `crossGear`
- L3503 `godLinkHeads`
- L3522 `linkGod`
- L3533 `checkForcedAttack`
- L3539 `gearFromUnder`
- L3556 `godHead`
- L3560 `execLeave`
- L4086 `payCandidates`
- L4149 `discardingPlayer`
- L4155 `execEffect`
- L8628 `useFree`
- L8675 `playFree`
- L8711 `becomeTopCreature`
- L8730 `execMove`
- L8872 `popTop`
- L8895 `faceUpShields`
- L8901 `removeFromShield`
- L8919 `placeOnShield`
- L8942 `putUnder`
- L8970 `deckLookReplaced`
- L8977 `underPlaced`
- L8983 `fireHyperspatialTriggers`
- L8998 `setTapped`
- L9007 `moveTo`
- L9017 `putEvolutionFree`
- L9064 `evolveTask`
- L9068 `putIntoBattle`
- L9090 `lookAtTop`
- L9259 `awakenLink`
- L9303 `equipEvolveLink`
- L9339 `splitGodLink`
- L9351 `unlink`
- L9373 `removeOwnSeals`
- L9408 `soulRaid`
- L9441 `stacked`
- L9449 `withTargets`
- L9647 `abilityTasks`
- L9663 `fireElementEntered`
- L9673 `doublesLeave`
- L9680 `turnTriggers`
- L9690 `superTriggerLocked`
- L9694 `triggerFrom`
- L9765 `addSimultaneousSubject`
- L9777 `untapCreature`
- L9793 `graveWatchers`
- L9797 `awake`
- L9802 `triggerOthers`
- L9810 `whoMatches`
- L9815 `emit`
- L10206 `random`
- L10212 `shuffle`
- L10227 `shuffled`
- L10237 `topOfDeck`
- L10242 `draw`
- L10304 `deckToGrave`
- L10314 `shieldStays`
- L10318 `gachinkoWonBy`
- L10325 `tapPay`
- L10333 `moveCard`
- L10657 `deckLockedBy`
- L10662 `checkStateBased`
- L10727 `gameOver`
- L10753 `sendUnderToDeckBottom`
- L10768 `avertLossFromHand`
- L10791 `avertLossDestroySelf`
- L10846 `avertLossDestroyOwn`
- L10892 `avertLossUnder`
- L10908 `avertLoss`
- L10948 `name`
- L10956 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1399 · elseMana:1403 · costPick:1413 · turnSwitch:1435 · effect:1439 · denyTriggers:1476 · confirmOptional:1496 · castSpell:1516 · spellToGrave:1634 · enterBattle:1840 · leave:2235 · commandUnseal:2243 · attackSwap:2246 · attackSwapOrder:2249 · pickTrigger:2262 · stepTrigger:2265 · abilityEnd:2290 · kirifudash:2293 · attackEnd:2309 · linkRelease:2352 · hyperize:2370 · blockStep:2391 · attackResolve:2422 · directAttack:2451 · battle:2457 · battleWon:2703 · beforeBreak:2707 · breakShields:2719 · shieldTrigger:3141 · orderShieldTriggers:3144

### execLeave
stay:3704 · foeTopParity:3707 · discardSelf:3725 · effects:3728 · flipSource:3731 · foeBreaksShield:3737 · releaseCellToHyper:3741 · tapSource:3754 · tapSelf:3757 · underSource:3760 · millCheck:3763 · shedUnder:3775 · underToDeckBottom:3790 · gearBack:3800 · awakenSelf:3810 · unflip:3813 · shedTop:3827 · seal:3841 · escape:3850 · selfToMana:3860 · destroySelf:3863 · shieldToGrave:3866 · forbiddenCores:3881 · detachGear:3891 · faceUpShieldDown:3896 · faceUpShieldToGrave:3907 · avertCost:3925 · payCards:3958 · destroyOther:3998

### execEffect
draw:4165 · addManaFromDeck:4198 · addShieldFromDeck:4200 · choose:4208 · nextSummonDiscount:4213 · sealSelf:4224 · sealToDeckBottom:4227 · useTopIfNamed:4234 · eachChosen:4249 · openPack:4256 · swapShieldsDeck:4287 · castleToHand:4304 · enterOnCards:4319 · grSideways:4334 · grTopToMana:4341 · drawPerManaCivThenBottom:4348 · drawExtra:4356 · peekTopPlay:4359 · manaThenReveal:4371 · gStrikeUsed:4388 · kingCombine:4391 · gachinkoPlay:4407 · twinSpellsThenEnter:4429 · swapElementMana:4451 · markUsed:4478 · deckTopTo:4483 · revealUntilSameCost:4557 · discardRandom:4579 · discardSwap:4624 · faceDownShieldCards:4650 · topTwoAsShield:4660 · fightEach:4675 · offerTrigger:4686 · payTopCard:4689 · paidSummon:4721 · searchEvolveOntoSource:4776 · revealTopMulticolor:4796 · kingSpellDone:4803 · destroyDuplicates:4807 · seal:4825 · repeatSummonTriggers:4829 · parityLock:4836 · stackTwo:4846 · linkGods:4868 · lockSpellCost:4892 · gachinkoRepeat:4902 · revealDistinctTypes:4936 · markUsed:4957 · lockSpellCiv:4960 · graveAuraByDestroyedCost:4977 · grTopToBottom:4994 · untapFormerUnder:5006 · underRandomToGrave:5010 · discardUnder:5024 · optional:5090 · opponentMay:5100 · sBack:5104 · ifChosen:5115 · repeat:5120 · chooseDest:5162 · revealTopAll:5182 · revealUntil:5209 · revealPairByDiscard:5277 · returnThisSpell:5287 · soulRelease:5293 · winIfLastUnder:5311 · extraTurnPerTop:5319 · moveUnderMany:5326 · revealTopLure:5362 · markCreature:5390 · swapShieldDeckTop:5394 · splitPiles:5421 · raceTopThree:5445 · tuckUnder:5475 · flipAll:5492 · flipChosenPsychic:5503 · lockCostOfChosen:5518 · hyperPerChosenCost:5529 · equipChosenWeapon:5534 · attachGear:5559 · buzzRenda:5589 · upToTimes:5629 · magibomber:5639 · attachSelfToAttacker:5673 · lookAttachAura:5678 · grPerOtherAura:5714 · moveAura:5723 · grPerExcess:5730 · recastSelf:5735 · kirikoSpells:5748 · jojoMax:5788 · magiFight:5796 · auraFromGrave:5802 · blockedFoeDown:5808 · revealUntilDestroySmaller:5813 · tapManaQuake:5824 · revealFoePickBury:5848 · budgetPutFromManaGrave:5863 · revealAllRacePutOne:5887 · holdInHyperspatial:5912 · returnHeld:5917 · equipFromHyper:5925 · chooseRace:5951 · revealSpellsUnderSelf:5973 · castSpellUnderSelf:5985 · sabakiZ:6003 · tamaseedsBecomeCreatures:6009 · zeronLink:6012 · zeronBirth:6021 · zeroFoePower:6035 · civBury:6038 · buryOrdered:6063 · voidChoice:6078 · voidPut:6114 · crossSelf:6127 · mustAttackDestroy:6129 · underShield:6136 · crossToEvent:6154 · recross:6158 · yobinionFor:6173 · evolveOntoSelf:6184 · launcherE:6211 · returnBattlers:6242 · stripAllUnder:6248 · shuffleShields:6258 · returnUnderOfChosen:6270 · deckUnderChosen:6280 · thrillingThree:6293 · lockAllBut:6301 · manual:6319 · extraTurn:6331 · foeTopCost:6338 · addCivTurn:6347 · addRaceTurn:6351 · ifTopAll:6362 · flipAnyOwn:6369 · chosenOnTop:6380 · skipRestOfTurn:6385 · ownerTopOrBottom:6394 · chooseName:6407 · useOnce:6427 · zoneGate:6432 · dSwitchFlip:6434 · janken:6440 · evolvePerOwn:6479 · drawByIllustrator:6496 · putPerOwnCost:6510 · winGame:6519 · breakShields:6523 · selfAction:6526 · turnStatic:6590 · unlinkGod:6619 · playFree:6638 · cancelAttack:6657 · flipSelf:6667 · destroyTopCard:6691 · skipBattle:6709 · swapHandMana:6712 · redrawHand:6724 · splitFate:6734 · castSelfTwin:6765 · castOwnTwin:6770 · atNextTurnStart:6789 · atTurnEnd:6790 · useAbilityOf:6794 · godLink:6839 · godUnlink:6854 · swapGraveMana:6865 · shieldForce:6874 · dynamo:6890 · shieldPlus:6901 · handPlay:6943 · revealTopUse:6979 · ninjaChange:7069 · payMana:7089 · nextUseDiscount:7101 · reorderGr:7104 · peekTopVivid:7117 · auraFromMana:7135 · gatherAuras:7149 · moveAuraToOtherGr:7150 · destroyHostAfterBlock:7170 · revealDistinctRaces:7179 · chooseUntap:7199 · countOlUse:7212 · grSummon:7220 · afterAttack:7231 · unlockHyper:7239 · drawWhenDestroyed:7244 · protectBelowChosen:7248 · ownerChoose:7255 · deckSpellDuel:7267 · stealSpells:7296 · noUntapWhileSource:7318 · pickEachCivFromGrave:7323 · revealMatching:7343 · doubleNextEnterTrigger:7368 · borrowAbilities:7371 · bottomThenEvolveSelf:7379 · skipNextUntap:7389 · shuffleElement:7396 · chooseNumber:7409 · numberFromChosen:7419 · lookAtHand:7424 · tapOrUntap:7429 · millFoeUntilCreature:7447 · civPick:7469 · echoFoeHand:7504 · popcorn:7534 · duelistLink:7559 · foeManaZero:7587 · breakAllButChosen:7590 · markLeaveIfAttacked:7596 · openToAttack:7599 · lockPair:7602 · bottomAndRevive:7609 · revealPerHit:7626 · holdTappedBySource:7633 · unblockedDynamoBreak:7636 · revealSpellToCast:7640 · foePicksMyHand:7657 · deckSameNameForChosen:7669 · colorlessExtraBreak:7674 · revealPick:7681 · handUnderCreature:7711 · formerAurasToHand:7725 · grPickSummon:7728 · formerUnderToHand:7747 · foeBuryFaceUp:7751 · putDragheartCreature:7770 · announce:7786 · loseGame:7789 · putSelfFromHand:7792 · fight:7795 · fightPair:7804 · gachinko:7841 · flipShieldFace:7870 · destroyAttackTarget:7876 · uncrossAll:7881 · millDestroyCheaper:7885 · crossFormerGears:7894 · askDiscardShield:7901 · swapBlocker:7910 · gearAndHost:7918 · forceBlock:7928 · conditional:7937 · chooseOne:7942 · lookAtTop:7976 · pickAttackTarget:7979 · redirectAttack:7995 · putSelfOnto:8010 · becomeChosen:8023 · lockAttackUpToChosenCost:8032 · enterFromGrave:8039 · castManaTwins:8042 · mekuraidDone:8078 · powerMod:8084 · grantKeyword:8107 · move:8133 · foeTappedToPile:8139 · millUntil:8145 · ownerSacrifice:8155 · bounce:8160 · toHand:8161 · shieldToHand:8162 · graveyardToHand:8163 · toMana:8164 · toGraveyard:8165 · toShield:8166 · toDeckBottom:8167 · toDeckTop:8168 · putIntoBattle:8169 · destroy:8171 · ignoreStayThisTurn:8182 · tap:8185 · untap:8192 · turnFaceDown:8199 · putSelfIntoBattle:8204 · warpSummon:8211 · shuffleDeck:8223 · graveToDeckBottom:8230 · keepOneEachToDeck:8253 · graveyardToDeck:8304 · refreshHandShields:8335 · selfUnder:8366 · underOrShieldPile:8379 · revealTopUseOr:8427 · peekTopUse:8444 · powerPerTop:8479 · revealTopCard:8486 · playRevealed:8548 · soulRaid:8572 · removeOwnSeals:8574 · equipEvolveLink:8576 · awakenLink:8579 · shieldGamble:8582 · playFromHandFree:8602

### execMove
abyss:8775 · battle:8784 · under:8804 · deckTop:8807 · deckBottom:8819 · shieldTop:8821

### emit
CARD_DRAWN:9821 · CREATURE_SUMMONED:9827 · CREATURE_DESTROYED:9921 · CARD_MOVED:9972 · CREATURE_LEFT:10012 · ATTACK_DECLARED:10024 · CREATURE_TAPPED:10055 · SHIELD_LEFT:10070 · UNDER_LEFT:10085 · CARD_TARGETED:10092 · BLOCKED:10099 · BATTLE_WON:10108 · TURN_STARTED:10126 · TURN_ENDED:10129 · BROKE_SHIELDS:10132 · SHIELD_BROKEN:10140 · SHIELD_ADDED:10145 · CARD_DISCARDED:10152 · CARD_PLAYED:10179 · SPELL_CAST:10189

