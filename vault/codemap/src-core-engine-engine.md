---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10922行）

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
- L10917 **export** fn `cancelableSource`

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
- L8594 `useFree`
- L8641 `playFree`
- L8677 `becomeTopCreature`
- L8696 `execMove`
- L8838 `popTop`
- L8861 `faceUpShields`
- L8867 `removeFromShield`
- L8885 `placeOnShield`
- L8908 `putUnder`
- L8936 `deckLookReplaced`
- L8943 `underPlaced`
- L8949 `fireHyperspatialTriggers`
- L8964 `setTapped`
- L8973 `moveTo`
- L8983 `putEvolutionFree`
- L9030 `evolveTask`
- L9034 `putIntoBattle`
- L9056 `lookAtTop`
- L9224 `awakenLink`
- L9268 `equipEvolveLink`
- L9304 `splitGodLink`
- L9316 `unlink`
- L9338 `removeOwnSeals`
- L9373 `soulRaid`
- L9406 `stacked`
- L9414 `withTargets`
- L9612 `abilityTasks`
- L9628 `fireElementEntered`
- L9638 `doublesLeave`
- L9645 `turnTriggers`
- L9655 `superTriggerLocked`
- L9659 `triggerFrom`
- L9730 `addSimultaneousSubject`
- L9742 `untapCreature`
- L9758 `graveWatchers`
- L9762 `awake`
- L9767 `triggerOthers`
- L9775 `whoMatches`
- L9780 `emit`
- L10170 `random`
- L10176 `shuffle`
- L10191 `topOfDeck`
- L10196 `draw`
- L10258 `deckToGrave`
- L10268 `shieldStays`
- L10272 `gachinkoWonBy`
- L10279 `tapPay`
- L10287 `moveCard`
- L10608 `deckLockedBy`
- L10613 `checkStateBased`
- L10678 `gameOver`
- L10704 `sendUnderToDeckBottom`
- L10719 `avertLossFromHand`
- L10742 `avertLossDestroySelf`
- L10797 `avertLossDestroyOwn`
- L10843 `avertLossUnder`
- L10859 `avertLoss`
- L10903 `name`
- L10911 `log`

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
draw:4151 · addManaFromDeck:4184 · addShieldFromDeck:4186 · choose:4194 · nextSummonDiscount:4199 · sealSelf:4210 · sealToDeckBottom:4213 · useTopIfNamed:4220 · eachChosen:4235 · openPack:4242 · swapShieldsDeck:4273 · castleToHand:4290 · enterOnCards:4305 · grSideways:4320 · grTopToMana:4327 · drawPerManaCivThenBottom:4334 · drawExtra:4342 · peekTopPlay:4345 · manaThenReveal:4357 · gStrikeUsed:4374 · kingCombine:4377 · gachinkoPlay:4389 · twinSpellsThenEnter:4411 · swapElementMana:4433 · markUsed:4460 · deckTopTo:4465 · revealUntilSameCost:4539 · discardRandom:4561 · discardSwap:4605 · faceDownShieldCards:4631 · topTwoAsShield:4641 · fightEach:4656 · offerTrigger:4667 · payTopCard:4670 · paidSummon:4702 · searchEvolveOntoSource:4757 · revealTopMulticolor:4777 · kingSpellDone:4784 · destroyDuplicates:4788 · seal:4806 · repeatSummonTriggers:4810 · parityLock:4817 · stackTwo:4827 · linkGods:4849 · lockSpellCost:4873 · gachinkoRepeat:4883 · revealDistinctTypes:4917 · markUsed:4938 · lockSpellCiv:4941 · graveAuraByDestroyedCost:4958 · grTopToBottom:4975 · untapFormerUnder:4987 · underRandomToGrave:4991 · discardUnder:5005 · optional:5071 · opponentMay:5081 · sBack:5085 · ifChosen:5096 · repeat:5101 · chooseDest:5139 · revealTopAll:5159 · revealUntil:5186 · revealPairByDiscard:5250 · returnThisSpell:5260 · soulRelease:5263 · winIfLastUnder:5281 · extraTurnPerTop:5289 · moveUnderMany:5296 · revealTopLure:5332 · markCreature:5360 · swapShieldDeckTop:5364 · splitPiles:5391 · raceTopThree:5415 · tuckUnder:5445 · flipAll:5462 · flipChosenPsychic:5473 · lockCostOfChosen:5488 · hyperPerChosenCost:5499 · equipChosenWeapon:5504 · attachGear:5529 · buzzRenda:5559 · upToTimes:5599 · magibomber:5609 · attachSelfToAttacker:5643 · lookAttachAura:5648 · grPerOtherAura:5684 · moveAura:5693 · grPerExcess:5700 · recastSelf:5705 · kirikoSpells:5718 · jojoMax:5758 · magiFight:5766 · auraFromGrave:5772 · blockedFoeDown:5778 · revealUntilDestroySmaller:5783 · tapManaQuake:5794 · revealFoePickBury:5818 · budgetPutFromManaGrave:5833 · revealAllRacePutOne:5857 · holdInHyperspatial:5882 · returnHeld:5887 · equipFromHyper:5895 · chooseRace:5921 · revealSpellsUnderSelf:5943 · castSpellUnderSelf:5955 · sabakiZ:5973 · tamaseedsBecomeCreatures:5979 · zeronLink:5982 · zeronBirth:5991 · zeroFoePower:6005 · civBury:6008 · buryOrdered:6033 · voidChoice:6048 · voidPut:6084 · crossSelf:6097 · mustAttackDestroy:6099 · underShield:6106 · crossToEvent:6124 · recross:6128 · yobinionFor:6143 · evolveOntoSelf:6154 · launcherE:6181 · returnBattlers:6212 · stripAllUnder:6218 · shuffleShields:6228 · returnUnderOfChosen:6240 · deckUnderChosen:6250 · thrillingThree:6263 · lockAllBut:6271 · manual:6289 · extraTurn:6301 · foeTopCost:6308 · addRaceTurn:6317 · ifTopAll:6328 · flipAnyOwn:6335 · chosenOnTop:6346 · skipRestOfTurn:6351 · ownerTopOrBottom:6360 · chooseName:6373 · useOnce:6393 · zoneGate:6398 · dSwitchFlip:6400 · janken:6406 · evolvePerOwn:6445 · drawByIllustrator:6462 · putPerOwnCost:6476 · winGame:6485 · breakShields:6489 · selfAction:6492 · turnStatic:6556 · unlinkGod:6585 · playFree:6604 · cancelAttack:6623 · flipSelf:6633 · destroyTopCard:6657 · skipBattle:6675 · swapHandMana:6678 · redrawHand:6690 · splitFate:6700 · castSelfTwin:6731 · castOwnTwin:6736 · atNextTurnStart:6755 · atTurnEnd:6756 · useAbilityOf:6760 · godLink:6805 · godUnlink:6820 · swapGraveMana:6831 · shieldForce:6840 · dynamo:6856 · shieldPlus:6867 · handPlay:6909 · revealTopUse:6945 · ninjaChange:7035 · payMana:7055 · nextUseDiscount:7067 · reorderGr:7070 · peekTopVivid:7083 · auraFromMana:7101 · gatherAuras:7115 · moveAuraToOtherGr:7116 · destroyHostAfterBlock:7136 · revealDistinctRaces:7145 · chooseUntap:7165 · countOlUse:7178 · grSummon:7186 · afterAttack:7197 · unlockHyper:7205 · drawWhenDestroyed:7210 · protectBelowChosen:7214 · ownerChoose:7221 · deckSpellDuel:7233 · stealSpells:7262 · noUntapWhileSource:7284 · pickEachCivFromGrave:7289 · revealMatching:7309 · doubleNextEnterTrigger:7334 · borrowAbilities:7337 · bottomThenEvolveSelf:7345 · skipNextUntap:7355 · shuffleElement:7362 · chooseNumber:7375 · numberFromChosen:7385 · lookAtHand:7390 · tapOrUntap:7395 · millFoeUntilCreature:7413 · civPick:7435 · echoFoeHand:7470 · popcorn:7500 · duelistLink:7525 · foeManaZero:7553 · breakAllButChosen:7556 · markLeaveIfAttacked:7562 · openToAttack:7565 · lockPair:7568 · bottomAndRevive:7575 · revealPerHit:7592 · holdTappedBySource:7599 · unblockedDynamoBreak:7602 · revealSpellToCast:7606 · foePicksMyHand:7623 · deckSameNameForChosen:7635 · colorlessExtraBreak:7640 · revealPick:7647 · handUnderCreature:7677 · formerAurasToHand:7691 · grPickSummon:7694 · formerUnderToHand:7713 · foeBuryFaceUp:7717 · putDragheartCreature:7736 · announce:7752 · loseGame:7755 · putSelfFromHand:7758 · fight:7761 · fightPair:7770 · gachinko:7807 · flipShieldFace:7836 · destroyAttackTarget:7842 · uncrossAll:7847 · millDestroyCheaper:7851 · crossFormerGears:7860 · askDiscardShield:7867 · swapBlocker:7876 · gearAndHost:7884 · forceBlock:7894 · conditional:7903 · chooseOne:7908 · lookAtTop:7942 · pickAttackTarget:7945 · redirectAttack:7961 · putSelfOnto:7976 · becomeChosen:7989 · lockAttackUpToChosenCost:7998 · enterFromGrave:8005 · castManaTwins:8008 · mekuraidDone:8044 · powerMod:8050 · grantKeyword:8073 · move:8099 · foeTappedToPile:8105 · millUntil:8111 · ownerSacrifice:8121 · bounce:8126 · toHand:8127 · shieldToHand:8128 · graveyardToHand:8129 · toMana:8130 · toGraveyard:8131 · toShield:8132 · toDeckBottom:8133 · toDeckTop:8134 · putIntoBattle:8135 · destroy:8137 · ignoreStayThisTurn:8148 · tap:8151 · untap:8158 · turnFaceDown:8165 · putSelfIntoBattle:8170 · warpSummon:8177 · shuffleDeck:8189 · graveToDeckBottom:8196 · keepOneEachToDeck:8219 · graveyardToDeck:8270 · refreshHandShields:8301 · selfUnder:8332 · underOrShieldPile:8345 · revealTopUseOr:8393 · peekTopUse:8410 · powerPerTop:8445 · revealTopCard:8452 · playRevealed:8514 · soulRaid:8538 · removeOwnSeals:8540 · equipEvolveLink:8542 · awakenLink:8545 · shieldGamble:8548 · playFromHandFree:8568

### execMove
abyss:8741 · battle:8750 · under:8770 · deckTop:8773 · deckBottom:8785 · shieldTop:8787

### emit
CARD_DRAWN:9786 · CREATURE_SUMMONED:9792 · CREATURE_DESTROYED:9886 · CARD_MOVED:9937 · CREATURE_LEFT:9977 · ATTACK_DECLARED:9989 · CREATURE_TAPPED:10020 · SHIELD_LEFT:10035 · UNDER_LEFT:10050 · CARD_TARGETED:10057 · BLOCKED:10064 · BATTLE_WON:10073 · TURN_STARTED:10090 · TURN_ENDED:10093 · BROKE_SHIELDS:10096 · SHIELD_BROKEN:10104 · SHIELD_ADDED:10109 · CARD_DISCARDED:10116 · CARD_PLAYED:10143 · SPELL_CAST:10153

