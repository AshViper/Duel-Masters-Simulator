---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11470行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L123 **export** interface `ApplyResult`
- L128 **export** fn `applyAction`
- L132 fn `applyOne`
- L147 **export** class `IllegalAction`
- L149 interface `Response`
- L222 **export** fn `describeTrigger`
- L232 **export** interface `PendingEffectItem`
- L244 **export** fn `pendingEffectList`
- L270 fn `civAssignable`
- L287 fn `bindSubjectFilters`
- L325 fn `bindCondition`
- L332 fn `bindEvent`
- L368 fn `bindChosen`
- L377 **export** class `Ctx`
- L11465 **export** fn `cancelableSource`

## メソッド

- L390 `handle`
- L518 `manualMoveByRule`
- L558 `manual`
- L566 `nextPhase`
- L573 `enterPhase`
- L579 `runPhase`
- L728 `turnSwitch`
- L789 `chargeMana`
- L802 `auraAttached`
- L812 `playCard`
- L927 `picksOwnShields`
- L933 `playAlt`
- L953 `payAlt`
- L1043 `battleBonus`
- L1062 `attack`
- L1100 `respond`
- L1123 `run`
- L1159 `insertFront`
- L1163 `flushTriggers`
- L1184 `faceDownUntapped`
- L1188 `offerHandTriggers`
- L1245 `pickManaToUntap`
- L1261 `gateCandidates`
- L1268 `gateReady`
- L1278 `fireZoneGates`
- L1294 `execZoneGate`
- L1338 `gachinkoCost`
- L1343 `gachinkoBottom`
- L1349 `addTrigger`
- L1354 `execPickTrigger`
- L1380 `takeResponse`
- L1387 `holdDiscard`
- L1400 `noteUse`
- L1405 `effectTasks`
- L1410 `exec`
- L3194 `hasShieldTrigger`
- L3200 `execShieldTrigger`
- L3260 `spellTriggerGranted`
- L3266 `shieldPlusUsed`
- L3271 `castlePlaced`
- L3276 `chosenCount`
- L3283 `conditionalTrigger`
- L3292 `execAttackSwap`
- L3376 `carryAttackCount`
- L3385 `stackFromBattle`
- L3416 `execCommandUnseal`
- L3473 `finalField`
- L3479 `sealsLocked`
- L3488 `sealCard`
- L3507 `afterSealRemoved`
- L3535 `crossGear`
- L3542 `godLinkHeads`
- L3561 `linkGod`
- L3572 `checkForcedAttack`
- L3578 `gearFromUnder`
- L3595 `godHead`
- L3599 `execLeave`
- L4160 `payCandidates`
- L4223 `discardingPlayer`
- L4229 `execEffect`
- L9066 `useFree`
- L9113 `playFree`
- L9149 `becomeTopCreature`
- L9168 `execMove`
- L9310 `popTop`
- L9333 `faceUpShields`
- L9339 `removeFromShield`
- L9358 `selfUntargetable`
- L9365 `placeOnShield`
- L9388 `putUnder`
- L9416 `deckLookReplaced`
- L9423 `underPlaced`
- L9429 `fireHyperspatialTriggers`
- L9444 `setTapped`
- L9453 `moveTo`
- L9463 `putEvolutionFree`
- L9510 `evolveTask`
- L9514 `putIntoBattle`
- L9536 `lookAtTop`
- L9705 `awakenLink`
- L9749 `equipEvolveLink`
- L9785 `splitGodLink`
- L9797 `unlink`
- L9820 `removeOwnSeals`
- L9855 `soulRaid`
- L9888 `stacked`
- L9896 `withTargets`
- L10095 `abilityTasks`
- L10111 `fireElementEntered`
- L10121 `doublesLeave`
- L10128 `turnTriggers`
- L10138 `superTriggerLocked`
- L10142 `triggerFrom`
- L10231 `addSimultaneousSubject`
- L10243 `untapCreature`
- L10259 `graveWatchers`
- L10263 `awake`
- L10268 `triggerOthers`
- L10276 `whoMatches`
- L10281 `emit`
- L10676 `random`
- L10682 `shuffle`
- L10697 `shuffled`
- L10707 `topOfDeck`
- L10712 `draw`
- L10774 `deckToGrave`
- L10784 `shieldStays`
- L10788 `gachinkoWonBy`
- L10795 `tapPay`
- L10803 `moveCard`
- L11158 `deckLockedBy`
- L11163 `checkStateBased`
- L11228 `gameOver`
- L11256 `sendUnderToDeckBottom`
- L11271 `avertLossFromHand`
- L11294 `avertLossDestroySelf`
- L11349 `avertLossDestroyOwn`
- L11395 `avertLossUnder`
- L11411 `avertLoss`
- L11451 `name`
- L11459 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:394 · CROSS:396 · HYPERIZE:409 · CANCEL_EFFECT:418 · CONCEDE:428 · MANUAL_MOVE:431 · MANUAL_TAP:442 · MANUAL_DRAW:447 · MANUAL_SHUFFLE:452 · MANUAL_POWER:457 · MANUAL_LOG:462 · NEXT_PHASE:472 · END_TURN:475 · CHARGE_MANA:478 · PLAY_CARD:480 · ATTACK:483 · TAP_ABILITY:485

### runPhase
start:586 · draw:673 · end:683

### exec
phase:1413 · elseMana:1417 · costPick:1427 · turnSwitch:1449 · effect:1453 · denyTriggers:1490 · confirmOptional:1510 · castSpell:1530 · spellToGrave:1648 · enterBattle:1855 · leave:2251 · commandUnseal:2259 · attackSwap:2262 · attackSwapOrder:2265 · pickTrigger:2278 · stepTrigger:2281 · abilityEnd:2306 · kirifudash:2309 · attackEnd:2325 · linkRelease:2370 · hyperize:2388 · blockStep:2409 · attackResolve:2440 · directAttack:2469 · battle:2475 · battleWon:2725 · beforeBreak:2734 · breakShields:2746 · shieldTrigger:3171 · orderShieldTriggers:3174

### execLeave
stay:3761 · foeTopParity:3764 · discardSelf:3782 · effects:3785 · flipSource:3788 · foeBreaksShield:3794 · releaseCellToHyper:3798 · tapSource:3811 · tapSelf:3814 · underSource:3817 · millCheck:3820 · shedUnder:3832 · underToDeckBottom:3847 · gearBack:3857 · awakenSelf:3867 · unflip:3870 · shedTop:3886 · seal:3900 · escape:3909 · selfToMana:3919 · destroySelf:3922 · shieldToGrave:3925 · forbiddenCores:3940 · detachGear:3950 · faceUpShieldDown:3955 · faceUpShieldToGrave:3966 · avertCost:3984 · payCards:4017 · destroyOther:4057

### execEffect
draw:4239 · addManaFromDeck:4272 · addShieldFromDeck:4274 · choose:4282 · nextSummonDiscount:4287 · sealSelf:4298 · sealToDeckBottom:4301 · useTopIfNamed:4308 · eachChosen:4323 · openPack:4330 · swapShieldsDeck:4361 · castleToHand:4378 · enterOnCards:4393 · grSideways:4408 · grTopToMana:4415 · drawPerManaCivThenBottom:4422 · drawExtra:4430 · peekTopPlay:4433 · manaThenReveal:4445 · gStrikeUsed:4462 · kingCombine:4465 · gachinkoPlay:4481 · twinSpellsThenEnter:4503 · swapElementMana:4525 · markUsed:4552 · deckTopTo:4557 · revealUntilSameCost:4631 · discardRandom:4653 · discardSwap:4698 · faceDownShieldCards:4724 · topTwoAsShield:4734 · fightEach:4749 · offerTrigger:4760 · payTopCard:4763 · paidSummon:4795 · searchEvolveOntoSource:4850 · revealTopMulticolor:4870 · kingSpellDone:4877 · destroyDuplicates:4881 · seal:4899 · repeatSummonTriggers:4903 · parityLock:4910 · stackTwo:4920 · linkGods:4942 · lockSpellCost:4966 · gachinkoRepeat:4976 · revealDistinctTypes:5010 · markUsed:5031 · lockSpellCiv:5034 · graveAuraByDestroyedCost:5051 · grTopToBottom:5068 · untapFormerUnder:5080 · underRandomToGrave:5084 · discardUnder:5098 · optional:5166 · opponentMay:5176 · sBack:5180 · ifChosen:5191 · repeat:5196 · chooseDest:5240 · revealTopAll:5260 · revealUntil:5287 · revealPairByDiscard:5355 · returnThisSpell:5365 · soulRelease:5371 · winIfLastUnder:5390 · extraTurnPerTop:5398 · moveUnderMany:5405 · revealTopLure:5441 · markCreature:5469 · swapShieldDeckTop:5473 · splitPiles:5500 · raceTopThree:5524 · tuckUnder:5554 · flipAll:5571 · flipChosenPsychic:5582 · lockCostOfChosen:5597 · hyperPerChosenCost:5608 · equipChosenWeapon:5613 · attachGear:5638 · buzzRenda:5668 · upToTimes:5708 · magibomber:5718 · attachSelfToAttacker:5752 · lookAttachAura:5757 · grPerOtherAura:5793 · moveAura:5802 · grPerExcess:5809 · recastSelf:5814 · kirikoSpells:5827 · jojoMax:5867 · magiFight:5875 · setFoePower:5882 · downByChosenCards:5886 · downByHostAuras:5891 · breakAllButOne:5897 · destroyBelowEvent:5911 · showOneFoeChooses:5919 · sameCostBottom:5940 · jokersSlot:5953 · randomHandSwap:5985 · jankenStreak:6003 · extraBreakPerChosen:6015 · attackToll:6021 · repeatSpell:6038 · auraFromGraveToHost:6045 · eventUnderNeo:6059 · castSameNameFromDeck:6071 · spellRevealDuel:6085 · stripExLifeBattle:6098 · returnLeftThisTurn:6116 · eachPickManaFaceDown:6128 · lockNameIfMulti:6144 · handBottomPerChosen:6150 · drawAllButBottom:6155 · auraFromGrave:6160 · blockedFoeDown:6166 · revealUntilDestroySmaller:6171 · tapManaQuake:6182 · revealFoePickBury:6206 · budgetPutFromManaGrave:6221 · revealAllRacePutOne:6245 · holdInHyperspatial:6270 · returnHeld:6275 · equipFromHyper:6283 · chooseRace:6309 · revealSpellsUnderSelf:6331 · castSpellUnderSelf:6343 · sabakiZ:6361 · tamaseedsBecomeCreatures:6367 · zeronLink:6370 · zeronBirth:6379 · zeroFoePower:6393 · civBury:6396 · buryOrdered:6421 · voidChoice:6436 · voidPut:6472 · crossSelf:6485 · mustAttackDestroy:6487 · underShield:6494 · crossToEvent:6513 · recross:6517 · yobinionFor:6532 · evolveOntoSelf:6543 · launcherE:6570 · returnBattlers:6601 · stripAllUnder:6607 · shuffleShields:6617 · returnUnderOfChosen:6629 · deckUnderChosen:6639 · thrillingThree:6652 · lockAllBut:6660 · manual:6678 · extraTurn:6690 · foeTopCost:6697 · addCivTurn:6706 · addRaceTurn:6710 · ifTopAll:6721 · flipAnyOwn:6728 · chosenOnTop:6739 · skipRestOfTurn:6744 · ownerTopOrBottom:6753 · chooseName:6766 · useOnce:6786 · zoneGate:6791 · dSwitchFlip:6793 · janken:6799 · evolvePerOwn:6838 · drawByIllustrator:6855 · putPerOwnCost:6869 · winGame:6878 · breakShields:6882 · doubleAttackTriggers:6885 · selfAction:6889 · turnStatic:6953 · unlinkGod:6982 · playFree:7001 · cancelAttack:7020 · flipSelf:7030 · destroyTopCard:7058 · skipBattle:7076 · swapHandMana:7079 · redrawHand:7091 · splitFate:7101 · castSelfTwin:7132 · castOwnTwin:7137 · atNextTurnStart:7156 · atTurnEnd:7157 · useAbilityOf:7161 · godLink:7206 · godUnlink:7221 · swapGraveMana:7232 · shieldForce:7241 · dynamo:7257 · shieldStack:7268 · shieldPlus:7286 · handPlay:7330 · revealTopUse:7366 · ninjaChange:7456 · payMana:7476 · nextUseDiscount:7488 · reorderGr:7491 · peekTopVivid:7504 · auraFromMana:7522 · gatherAuras:7536 · moveAuraToOtherGr:7537 · destroyHostAfterBlock:7557 · revealDistinctRaces:7566 · chooseUntap:7586 · countOlUse:7599 · grSummon:7607 · afterAttack:7618 · unlockHyper:7626 · drawWhenDestroyed:7631 · protectBelowChosen:7635 · ownerChoose:7642 · deckSpellDuel:7654 · stealSpells:7683 · noUntapWhileSource:7705 · pickEachCivFromGrave:7710 · revealMatching:7730 · doubleNextEnterTrigger:7755 · borrowAbilities:7758 · bottomThenEvolveSelf:7766 · skipNextUntap:7776 · shuffleElement:7783 · chooseNumber:7796 · numberFromChosen:7806 · lookAtHand:7811 · tapOrUntap:7816 · millFoeUntilCreature:7834 · civPick:7856 · echoFoeHand:7891 · popcorn:7921 · duelistLink:7946 · foeManaZero:7974 · breakAllButChosen:7977 · markLeaveIfAttacked:7983 · openToAttack:7986 · lockPair:7989 · bottomAndRevive:7996 · revealPerHit:8013 · holdTappedBySource:8020 · unblockedDynamoBreak:8023 · revealSpellToCast:8027 · foePicksMyHand:8044 · revealUntilPair:8056 · shuffleInAndDraw:8072 · deckSameNameForChosen:8089 · colorlessExtraBreak:8094 · revealPick:8101 · handUnderCreature:8131 · formerAurasToHand:8145 · grPickSummon:8148 · formerUnderToHand:8167 · foeBuryFaceUp:8171 · putDragheartCreature:8190 · announce:8206 · loseGame:8209 · putSelfFromHand:8212 · fight:8215 · fightPair:8224 · gachinko:8261 · flipShieldFace:8290 · destroyAttackTarget:8296 · uncrossAll:8301 · millDestroyCheaper:8305 · crossFormerGears:8314 · askDiscardShield:8321 · swapBlocker:8330 · gearAndHost:8338 · forceBlock:8348 · conditional:8357 · chooseOne:8362 · lookAtTop:8396 · pickAttackTarget:8399 · redirectAttack:8415 · putSelfOnto:8430 · becomeChosen:8443 · lockAttackUpToChosenCost:8452 · enterFromGrave:8459 · castManaTwins:8462 · mekuraidDone:8498 · powerMod:8504 · grantKeyword:8527 · move:8553 · foeTappedToPile:8559 · millUntil:8565 · ownerSacrifice:8575 · bounce:8580 · toHand:8581 · shieldToHand:8582 · graveyardToHand:8583 · toMana:8584 · toGraveyard:8585 · toShield:8586 · toDeckBottom:8587 · toDeckTop:8588 · putIntoBattle:8589 · battleStrongest:8591 · destroy:8609 · ignoreStayThisTurn:8620 · tap:8623 · untap:8630 · turnFaceDown:8637 · putSelfIntoBattle:8642 · warpSummon:8649 · shuffleDeck:8661 · graveToDeckBottom:8668 · keepOneEachToDeck:8691 · graveyardToDeck:8742 · refreshHandShields:8773 · selfUnder:8804 · underOrShieldPile:8817 · revealTopUseOr:8865 · peekTopUse:8882 · powerPerTop:8917 · revealTopCard:8924 · playRevealed:8986 · soulRaid:9010 · removeOwnSeals:9012 · equipEvolveLink:9014 · awakenLink:9017 · shieldGamble:9020 · playFromHandFree:9040

### execMove
abyss:9213 · battle:9222 · under:9242 · deckTop:9245 · deckBottom:9257 · shieldTop:9259

### emit
CARD_DRAWN:10287 · CREATURE_SUMMONED:10293 · CREATURE_DESTROYED:10388 · CARD_MOVED:10439 · CREATURE_LEFT:10479 · ATTACK_DECLARED:10491 · CREATURE_TAPPED:10523 · SHIELD_LEFT:10538 · UNDER_LEFT:10553 · CARD_TARGETED:10560 · BLOCKED:10567 · BATTLE_WON:10577 · TURN_STARTED:10595 · TURN_ENDED:10598 · BROKE_SHIELDS:10601 · SHIELD_BROKEN:10609 · SHIELD_ADDED:10614 · CARD_DISCARDED:10621 · CARD_PLAYED:10648 · SPELL_CAST:10658

