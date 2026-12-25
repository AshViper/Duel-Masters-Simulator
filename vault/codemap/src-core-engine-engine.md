---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（12038行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L124 **export** interface `ApplyResult`
- L129 **export** fn `applyAction`
- L133 fn `applyOne`
- L148 **export** class `IllegalAction`
- L150 interface `Response`
- L224 **export** fn `describeTrigger`
- L234 **export** interface `PendingEffectItem`
- L246 **export** fn `pendingEffectList`
- L272 fn `civAssignable`
- L289 fn `bindSubjectFilters`
- L327 fn `bindCondition`
- L334 fn `bindEvent`
- L371 fn `bindChosen`
- L380 **export** class `Ctx`
- L12033 **export** fn `cancelableSource`

## メソッド

- L393 `handle`
- L523 `manualMoveByRule`
- L563 `manual`
- L571 `nextPhase`
- L578 `enterPhase`
- L584 `runPhase`
- L733 `turnSwitch`
- L800 `chargeMana`
- L813 `auraAttached`
- L823 `playCard`
- L938 `picksOwnShields`
- L944 `playAlt`
- L964 `payAlt`
- L1054 `battleBonus`
- L1075 `attack`
- L1113 `respond`
- L1136 `run`
- L1172 `insertFront`
- L1176 `flushTriggers`
- L1197 `faceDownUntapped`
- L1201 `offerHandTriggers`
- L1258 `pickManaToUntap`
- L1274 `gateCandidates`
- L1281 `gateReady`
- L1291 `fireZoneGates`
- L1307 `execZoneGate`
- L1351 `gachinkoCost`
- L1356 `gachinkoBottom`
- L1362 `addTrigger`
- L1367 `execPickTrigger`
- L1393 `takeResponse`
- L1400 `holdDiscard`
- L1413 `noteUse`
- L1418 `effectTasks`
- L1423 `exec`
- L3261 `hasShieldTrigger`
- L3267 `execShieldTrigger`
- L3327 `spellTriggerGranted`
- L3333 `shieldPlusUsed`
- L3338 `castlePlaced`
- L3343 `chosenCount`
- L3350 `conditionalTrigger`
- L3359 `execAttackSwap`
- L3443 `carryAttackCount`
- L3452 `stackFromBattle`
- L3483 `execCommandUnseal`
- L3540 `finalField`
- L3546 `sealsLocked`
- L3555 `sealCard`
- L3574 `afterSealRemoved`
- L3602 `crossGear`
- L3615 `godLinkHeads`
- L3634 `linkGod`
- L3645 `checkForcedAttack`
- L3651 `gearFromUnder`
- L3668 `godHead`
- L3672 `execLeave`
- L4257 `payCandidates`
- L4320 `discardingPlayer`
- L4326 `execEffect`
- L9548 `useFree`
- L9595 `playFree`
- L9631 `becomeTopCreature`
- L9650 `execMove`
- L9792 `popTop`
- L9815 `faceUpShields`
- L9821 `removeFromShield`
- L9840 `selfUntargetable`
- L9847 `placeOnShield`
- L9870 `putUnder`
- L9898 `chooseFront`
- L9910 `deckLookReplaced`
- L9917 `underPlaced`
- L9923 `fireHyperspatialTriggers`
- L9938 `setTapped`
- L9947 `moveTo`
- L9957 `putEvolutionFree`
- L10004 `evolveTask`
- L10008 `putIntoBattle`
- L10030 `lookAtTop`
- L10199 `awakenLink`
- L10243 `equipEvolveLink`
- L10279 `splitGodLink`
- L10291 `unlink`
- L10314 `removeOwnSeals`
- L10349 `soulRaid`
- L10382 `stacked`
- L10390 `withTargets`
- L10589 `abilityTasks`
- L10605 `fireElementEntered`
- L10615 `doublesLeave`
- L10622 `turnTriggers`
- L10632 `superTriggerLocked`
- L10640 `triggerFrom`
- L10755 `addSimultaneousSubject`
- L10767 `untapCreature`
- L10787 `graveWatchers`
- L10791 `awake`
- L10796 `triggerOthers`
- L10804 `whoMatches`
- L10809 `emit`
- L11211 `random`
- L11217 `shuffle`
- L11232 `shuffled`
- L11242 `topOfDeck`
- L11247 `draw`
- L11309 `deckToGrave`
- L11319 `shieldStays`
- L11323 `gachinkoWonBy`
- L11330 `tapPay`
- L11338 `moveCard`
- L11710 `deckLockedBy`
- L11715 `checkStateBased`
- L11786 `gameOver`
- L11814 `sendUnderToDeckBottom`
- L11829 `avertLossFromHand`
- L11852 `avertLossDestroySelf`
- L11915 `avertLossDestroyOwn`
- L11963 `avertLossUnder`
- L11979 `avertLoss`
- L12019 `name`
- L12027 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:397 · CROSS:399 · HYPERIZE:412 · CANCEL_EFFECT:421 · CONCEDE:431 · MANUAL_MOVE:434 · MANUAL_TAP:445 · MANUAL_DRAW:450 · MANUAL_SHUFFLE:455 · MANUAL_POWER:460 · MANUAL_LOG:465 · NEXT_PHASE:475 · END_TURN:478 · CHARGE_MANA:481 · PLAY_CARD:483 · ATTACK:486 · TAP_ABILITY:488

### runPhase
start:591 · draw:678 · end:688

### exec
phase:1426 · elseMana:1430 · costPick:1440 · turnSwitch:1462 · effect:1466 · denyTriggers:1503 · confirmOptional:1523 · castSpell:1543 · spellToGrave:1661 · enterBattle:1868 · leave:2273 · commandUnseal:2281 · attackSwap:2284 · attackSwapOrder:2287 · pickTrigger:2300 · stepTrigger:2303 · abilityEnd:2328 · kirifudash:2331 · attackEnd:2347 · linkRelease:2392 · hyperize:2410 · blockStep:2431 · attackResolve:2462 · directAttack:2491 · battle:2497 · battleWon:2762 · beforeBreak:2771 · breakShields:2783 · shieldTrigger:3238 · orderShieldTriggers:3241

### execLeave
stay:3834 · foeTopParity:3837 · discardSelf:3855 · effects:3858 · flipSource:3861 · foeBreaksShield:3867 · releaseCellToHyper:3871 · tapSource:3884 · tapSelf:3887 · underSource:3890 · millCheck:3893 · shedUnder:3905 · underToDeckBottom:3920 · gearBack:3930 · awakenSelf:3940 · unflip:3943 · shedTop:3961 · seal:3975 · escape:3984 · selfToMana:3994 · destroySelf:3997 · shieldToGrave:4000 · forbiddenCores:4015 · detachGear:4025 · faceUpShieldDown:4030 · faceUpShieldToGrave:4041 · avertCost:4059 · payCards:4092 · destroyOther:4154

### execEffect
draw:4336 · addManaFromDeck:4369 · addShieldFromDeck:4371 · choose:4379 · nextSummonDiscount:4384 · sealSelf:4395 · sealToDeckBottom:4398 · useTopIfNamed:4405 · eachChosen:4420 · openPack:4427 · swapShieldsDeck:4458 · castleToHand:4475 · enterOnCards:4490 · grSideways:4505 · grTopToMana:4512 · drawPerManaCivThenBottom:4519 · drawExtra:4527 · peekTopPlay:4530 · manaThenReveal:4542 · gStrikeUsed:4559 · kingCombine:4563 · gachinkoPlay:4579 · twinSpellsThenEnter:4601 · swapElementMana:4623 · markUsed:4650 · deckTopTo:4655 · revealUntilSameCost:4729 · discardRandom:4751 · discardSwap:4796 · faceDownShieldCards:4822 · topTwoAsShield:4832 · fightEach:4847 · offerTrigger:4858 · payTopCard:4861 · paidSummon:4893 · searchEvolveOntoSource:4948 · revealTopMulticolor:4968 · kingSpellDone:4975 · destroyDuplicates:4979 · seal:4997 · repeatSummonTriggers:5001 · parityLock:5008 · stackTwo:5018 · linkGods:5040 · lockSpellCost:5064 · gachinkoRepeat:5074 · revealDistinctTypes:5108 · markUsed:5129 · lockSpellCiv:5132 · graveAuraByDestroyedCost:5149 · grTopToBottom:5166 · untapFormerUnder:5178 · underRandomToGrave:5182 · discardUnder:5196 · optional:5264 · opponentMay:5274 · sBack:5278 · ifChosen:5289 · repeat:5294 · chooseDest:5338 · revealTopAll:5358 · revealUntil:5385 · revealPairByDiscard:5453 · returnThisSpell:5463 · soulRelease:5469 · winIfLastUnder:5488 · extraTurnPerTop:5496 · moveUnderMany:5503 · revealTopLure:5539 · markCreature:5567 · swapShieldDeckTop:5571 · splitPiles:5598 · raceTopThree:5622 · tuckUnder:5652 · flipAll:5669 · flipChosenPsychic:5680 · lockCostOfChosen:5695 · hyperPerChosenCost:5706 · equipChosenWeapon:5711 · attachGear:5736 · buzzRenda:5766 · upToTimes:5806 · magibomber:5816 · attachSelfToAttacker:5850 · lookAttachAura:5855 · grPerOtherAura:5891 · moveAura:5900 · grPerExcess:5907 · recastSelf:5912 · kirikoSpells:5925 · jojoMax:5965 · magiFight:5973 · setFoePower:5980 · downByChosenCards:5984 · downByHostAuras:5989 · breakAllButOne:5995 · destroyBelowEvent:6009 · showOneFoeChooses:6017 · sameCostBottom:6038 · jokersSlot:6051 · randomHandSwap:6083 · jankenStreak:6101 · extraBreakPerChosen:6113 · attackToll:6119 · repeatSpell:6136 · auraFromGraveToHost:6143 · eventUnderNeo:6157 · castSameNameFromDeck:6169 · spellRevealDuel:6183 · stripExLifeBattle:6196 · returnLeftThisTurn:6214 · forceUntap:6227 · crossFromMana:6230 · underNeoSelf:6235 · returnSelfOnWin:6248 · bottomIfNamed:6253 · summonFromTopThenDie:6269 · gearPerDragon:6291 · peekShieldPair:6315 · topThenSelfOnIt:6342 · evolveEventFromGrave:6355 · eachPickManaFaceDown:6372 · lockNameIfMulti:6388 · handBottomPerChosen:6394 · drawAllButBottom:6399 · auraFromGrave:6404 · blockedFoeDown:6410 · revealUntilDestroySmaller:6415 · tapManaQuake:6426 · revealFoePickBury:6450 · budgetPutFromManaGrave:6465 · revealAllRacePutOne:6489 · holdInHyperspatial:6514 · returnHeld:6519 · equipFromHyper:6527 · chooseRace:6553 · revealSpellsUnderSelf:6575 · castSpellUnderSelf:6587 · sabakiZ:6605 · tamaseedsBecomeCreatures:6611 · zeronLink:6614 · zeronBirth:6623 · zeroFoePower:6637 · civBury:6640 · buryOrdered:6665 · voidChoice:6680 · voidPut:6716 · crossSelf:6729 · mustAttackDestroy:6731 · underShield:6738 · crossToEvent:6757 · recross:6761 · yobinionFor:6776 · evolveOntoSelf:6787 · launcherE:6814 · returnBattlers:6845 · stripAllUnder:6851 · shuffleShields:6861 · returnUnderOfChosen:6873 · deckUnderChosen:6883 · thrillingThree:6896 · lockAllBut:6904 · manual:6922 · extraTurn:6934 · foeTopCost:6941 · addCivTurn:6950 · addRaceTurn:6954 · ifTopAll:6965 · flipAnyOwn:6972 · chosenOnTop:6983 · skipRestOfTurn:6988 · ownerTopOrBottom:6997 · chooseName:7010 · useOnce:7030 · zoneGate:7035 · dSwitchFlip:7037 · janken:7043 · evolvePerOwn:7082 · drawByIllustrator:7099 · putPerOwnCost:7113 · winGame:7122 · breakShields:7126 · doubleAttackTriggers:7129 · selfAction:7133 · graveFrom:7197 · turnStatic:7200 · unlinkGod:7229 · playFree:7248 · creaturesOntoShields:7267 · searchShowKeepOne:7294 · spergia:7319 · orderDeckTop:7333 · drawPerShieldTaken:7349 · paySuzaku:7354 · discardToCounter:7373 · foeMayCastThis:7387 · castEventSpell:7410 · foeShieldPerBuried:7421 · auraFollow:7434 · useShieldFaceUps:7446 · mayFaceUpDeckTop:7479 · cancelAttack:7493 · flipSelf:7503 · destroyTopCard:7531 · skipBattle:7549 · swapHandMana:7552 · redrawHand:7564 · splitFate:7574 · castSelfTwin:7605 · castOwnTwin:7610 · atNextTurnStart:7629 · atTurnEnd:7630 · useAbilityOf:7634 · godLink:7679 · godUnlink:7694 · swapGraveMana:7705 · shieldForce:7714 · dynamo:7730 · shieldStack:7741 · shieldPlus:7759 · handPlay:7803 · revealTopUse:7839 · ninjaChange:7929 · payMana:7949 · nextUseDiscount:7961 · reorderGr:7964 · peekTopVivid:7977 · auraFromMana:7995 · gatherAuras:8009 · moveAuraToOtherGr:8010 · destroyHostAfterBlock:8030 · revealDistinctRaces:8039 · chooseUntap:8059 · countOlUse:8072 · grSummon:8080 · afterAttack:8091 · unlockHyper:8099 · drawWhenDestroyed:8104 · protectBelowChosen:8108 · ownerChoose:8115 · deckSpellDuel:8127 · stealSpells:8156 · noUntapWhileSource:8178 · pickEachCivFromGrave:8183 · revealMatching:8203 · doubleNextEnterTrigger:8228 · borrowAbilities:8231 · bottomThenEvolveSelf:8239 · skipNextUntap:8249 · shuffleElement:8256 · chooseNumber:8269 · numberFromChosen:8279 · lookAtHand:8284 · tapOrUntap:8289 · millFoeUntilCreature:8307 · civPick:8329 · echoFoeHand:8364 · popcorn:8394 · duelistLink:8419 · foeManaZero:8447 · breakAllButChosen:8450 · markLeaveIfAttacked:8456 · openToAttack:8459 · lockPair:8462 · bottomAndRevive:8469 · revealPerHit:8486 · holdTappedBySource:8493 · unblockedDynamoBreak:8496 · revealSpellToCast:8500 · foePicksMyHand:8517 · revealUntilPair:8529 · shuffleInAndDraw:8545 · deckSameNameForChosen:8562 · gacha:8567 · colorlessExtraBreak:8575 · revealPick:8582 · handUnderCreature:8612 · formerAurasToHand:8626 · grPickSummon:8629 · formerUnderToHand:8648 · foeBuryFaceUp:8652 · putDragheartCreature:8671 · announce:8687 · loseGame:8690 · putSelfFromHand:8693 · fight:8696 · fightPair:8705 · gachinko:8742 · flipShieldFace:8771 · destroyAttackTarget:8777 · uncrossAll:8782 · millDestroyCheaper:8786 · crossFormerGears:8795 · askDiscardShield:8802 · swapBlocker:8811 · gearAndHost:8819 · forceBlock:8829 · conditional:8838 · chooseOne:8843 · lookAtTop:8877 · pickAttackTarget:8880 · redirectAttack:8896 · putSelfOnto:8911 · becomeChosen:8924 · lockAttackUpToChosenCost:8933 · enterFromGrave:8940 · castManaTwins:8943 · mekuraidDone:8979 · powerMod:8985 · grantKeyword:9009 · move:9035 · foeTappedToPile:9041 · millUntil:9047 · ownerSacrifice:9057 · bounce:9062 · toHand:9063 · shieldToHand:9064 · graveyardToHand:9065 · toMana:9066 · toGraveyard:9067 · toShield:9068 · toDeckBottom:9069 · toDeckTop:9070 · putIntoBattle:9071 · battleStrongest:9073 · destroy:9091 · ignoreStayThisTurn:9102 · tap:9105 · untap:9112 · turnFaceDown:9119 · putSelfIntoBattle:9124 · warpSummon:9131 · shuffleDeck:9143 · graveToDeckBottom:9150 · keepOneEachToDeck:9173 · graveyardToDeck:9224 · refreshHandShields:9255 · selfUnder:9286 · underOrShieldPile:9299 · revealTopUseOr:9347 · peekTopUse:9364 · powerPerTop:9399 · revealTopCard:9406 · playRevealed:9468 · soulRaid:9492 · removeOwnSeals:9494 · equipEvolveLink:9496 · awakenLink:9499 · shieldGamble:9502 · playFromHandFree:9522

### execMove
abyss:9695 · battle:9704 · under:9724 · deckTop:9727 · deckBottom:9739 · shieldTop:9741

### emit
CARD_DRAWN:10815 · CREATURE_SUMMONED:10821 · CREATURE_DESTROYED:10917 · CARD_MOVED:10971 · CREATURE_LEFT:11011 · ATTACK_DECLARED:11023 · CREATURE_TAPPED:11055 · SHIELD_LEFT:11070 · UNDER_LEFT:11085 · CARD_TARGETED:11092 · BLOCKED:11099 · BATTLE_WON:11109 · TURN_STARTED:11129 · TURN_ENDED:11132 · BROKE_SHIELDS:11135 · SHIELD_BROKEN:11143 · SHIELD_ADDED:11148 · CARD_DISCARDED:11155 · CARD_PLAYED:11183 · SPELL_CAST:11193

