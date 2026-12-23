---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10830行）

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
- L10825 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L781 `chargeMana`
- L794 `auraAttached`
- L804 `playCard`
- L919 `picksOwnShields`
- L925 `playAlt`
- L945 `payAlt`
- L1035 `battleBonus`
- L1054 `attack`
- L1092 `respond`
- L1115 `run`
- L1151 `insertFront`
- L1155 `flushTriggers`
- L1176 `faceDownUntapped`
- L1180 `offerHandTriggers`
- L1237 `pickManaToUntap`
- L1253 `gateCandidates`
- L1260 `gateReady`
- L1270 `fireZoneGates`
- L1286 `execZoneGate`
- L1329 `addTrigger`
- L1334 `execPickTrigger`
- L1360 `takeResponse`
- L1367 `holdDiscard`
- L1380 `noteUse`
- L1385 `effectTasks`
- L1390 `exec`
- L3146 `hasShieldTrigger`
- L3152 `execShieldTrigger`
- L3212 `spellTriggerGranted`
- L3219 `chosenCount`
- L3226 `conditionalTrigger`
- L3235 `execAttackSwap`
- L3319 `carryAttackCount`
- L3328 `stackFromBattle`
- L3359 `execCommandUnseal`
- L3416 `finalField`
- L3422 `sealsLocked`
- L3431 `sealCard`
- L3450 `afterSealRemoved`
- L3478 `crossGear`
- L3485 `godLinkHeads`
- L3504 `linkGod`
- L3515 `checkForcedAttack`
- L3521 `gearFromUnder`
- L3538 `godHead`
- L3542 `execLeave`
- L4062 `payCandidates`
- L4124 `discardingPlayer`
- L4130 `execEffect`
- L8517 `useFree`
- L8564 `playFree`
- L8600 `becomeTopCreature`
- L8619 `execMove`
- L8761 `popTop`
- L8784 `faceUpShields`
- L8790 `removeFromShield`
- L8808 `placeOnShield`
- L8831 `putUnder`
- L8859 `deckLookReplaced`
- L8866 `underPlaced`
- L8872 `fireHyperspatialTriggers`
- L8887 `setTapped`
- L8896 `moveTo`
- L8906 `putEvolutionFree`
- L8953 `evolveTask`
- L8957 `putIntoBattle`
- L8979 `lookAtTop`
- L9147 `awakenLink`
- L9191 `equipEvolveLink`
- L9227 `splitGodLink`
- L9239 `unlink`
- L9261 `removeOwnSeals`
- L9296 `soulRaid`
- L9329 `stacked`
- L9337 `withTargets`
- L9534 `abilityTasks`
- L9550 `fireElementEntered`
- L9560 `doublesLeave`
- L9567 `turnTriggers`
- L9577 `superTriggerLocked`
- L9581 `triggerFrom`
- L9652 `addSimultaneousSubject`
- L9664 `untapCreature`
- L9680 `graveWatchers`
- L9684 `awake`
- L9689 `triggerOthers`
- L9697 `whoMatches`
- L9702 `emit`
- L10095 `random`
- L10101 `shuffle`
- L10116 `topOfDeck`
- L10121 `draw`
- L10183 `deckToGrave`
- L10193 `shieldStays`
- L10197 `moveCard`
- L10516 `deckLockedBy`
- L10521 `checkStateBased`
- L10586 `gameOver`
- L10612 `sendUnderToDeckBottom`
- L10627 `avertLossFromHand`
- L10650 `avertLossDestroySelf`
- L10705 `avertLossDestroyOwn`
- L10751 `avertLossUnder`
- L10767 `avertLoss`
- L10811 `name`
- L10819 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1833 · leave:2226 · commandUnseal:2234 · attackSwap:2237 · attackSwapOrder:2240 · pickTrigger:2253 · stepTrigger:2256 · abilityEnd:2281 · kirifudash:2284 · attackEnd:2300 · linkRelease:2343 · hyperize:2361 · blockStep:2382 · attackResolve:2413 · directAttack:2442 · battle:2448 · battleWon:2689 · beforeBreak:2693 · breakShields:2705 · shieldTrigger:3123 · orderShieldTriggers:3126

### execLeave
stay:3686 · foeTopParity:3689 · discardSelf:3707 · effects:3710 · flipSource:3713 · foeBreaksShield:3719 · releaseCellToHyper:3723 · tapSource:3736 · tapSelf:3739 · underSource:3742 · millCheck:3745 · shedUnder:3757 · underToDeckBottom:3772 · gearBack:3782 · awakenSelf:3792 · unflip:3795 · shedTop:3809 · seal:3823 · escape:3832 · selfToMana:3842 · destroySelf:3845 · shieldToGrave:3848 · forbiddenCores:3863 · detachGear:3873 · faceUpShieldDown:3878 · faceUpShieldToGrave:3889 · avertCost:3907 · payCards:3940 · destroyOther:3979

### execEffect
draw:4140 · addManaFromDeck:4173 · addShieldFromDeck:4175 · choose:4183 · nextSummonDiscount:4188 · sealSelf:4199 · sealToDeckBottom:4202 · useTopIfNamed:4209 · eachChosen:4224 · openPack:4231 · swapShieldsDeck:4262 · castleToHand:4279 · enterOnCards:4294 · grSideways:4309 · grTopToMana:4316 · drawPerManaCivThenBottom:4323 · drawExtra:4331 · peekTopPlay:4334 · manaThenReveal:4346 · gStrikeUsed:4363 · kingCombine:4366 · gachinkoPlay:4378 · twinSpellsThenEnter:4400 · swapElementMana:4422 · markUsed:4449 · deckTopTo:4454 · revealUntilSameCost:4528 · discardRandom:4550 · discardSwap:4594 · faceDownShieldCards:4620 · topTwoAsShield:4630 · fightEach:4645 · offerTrigger:4656 · payTopCard:4659 · paidSummon:4691 · searchEvolveOntoSource:4746 · revealTopMulticolor:4766 · kingSpellDone:4773 · destroyDuplicates:4777 · seal:4795 · repeatSummonTriggers:4799 · parityLock:4806 · stackTwo:4816 · linkGods:4838 · lockSpellCost:4862 · gachinkoRepeat:4872 · revealDistinctTypes:4904 · markUsed:4925 · lockSpellCiv:4928 · graveAuraByDestroyedCost:4945 · grTopToBottom:4962 · untapFormerUnder:4974 · underRandomToGrave:4978 · discardUnder:4992 · optional:5058 · opponentMay:5068 · sBack:5072 · ifChosen:5083 · repeat:5088 · chooseDest:5126 · revealTopAll:5146 · revealUntil:5173 · revealPairByDiscard:5237 · returnThisSpell:5247 · soulRelease:5250 · winIfLastUnder:5268 · extraTurnPerTop:5276 · moveUnderMany:5283 · revealTopLure:5319 · markCreature:5347 · swapShieldDeckTop:5351 · splitPiles:5378 · raceTopThree:5402 · tuckUnder:5432 · flipAll:5449 · flipChosenPsychic:5460 · lockCostOfChosen:5475 · hyperPerChosenCost:5486 · equipChosenWeapon:5491 · attachGear:5516 · buzzRenda:5546 · upToTimes:5586 · magibomber:5596 · attachSelfToAttacker:5630 · lookAttachAura:5635 · grPerOtherAura:5671 · moveAura:5680 · grPerExcess:5687 · recastSelf:5692 · kirikoSpells:5705 · jojoMax:5745 · magiFight:5753 · auraFromGrave:5759 · blockedFoeDown:5765 · revealUntilDestroySmaller:5770 · tapManaQuake:5781 · revealFoePickBury:5805 · budgetPutFromManaGrave:5820 · revealAllRacePutOne:5844 · holdInHyperspatial:5869 · returnHeld:5874 · equipFromHyper:5882 · chooseRace:5908 · revealSpellsUnderSelf:5930 · castSpellUnderSelf:5942 · sabakiZ:5960 · tamaseedsBecomeCreatures:5966 · zeronLink:5969 · zeronBirth:5978 · zeroFoePower:5992 · civBury:5995 · buryOrdered:6020 · voidChoice:6035 · voidPut:6071 · crossSelf:6084 · mustAttackDestroy:6086 · underShield:6093 · crossToEvent:6111 · recross:6115 · yobinionFor:6130 · evolveOntoSelf:6141 · launcherE:6168 · thrillingThree:6199 · lockAllBut:6207 · manual:6225 · extraTurn:6237 · foeTopCost:6244 · addRaceTurn:6253 · ifTopAll:6264 · flipAnyOwn:6271 · chosenOnTop:6282 · skipRestOfTurn:6287 · ownerTopOrBottom:6296 · chooseName:6309 · useOnce:6329 · zoneGate:6334 · dSwitchFlip:6336 · janken:6342 · evolvePerOwn:6381 · drawByIllustrator:6398 · putPerOwnCost:6412 · winGame:6421 · breakShields:6425 · selfAction:6428 · turnStatic:6492 · unlinkGod:6521 · playFree:6540 · cancelAttack:6559 · flipSelf:6569 · destroyTopCard:6593 · skipBattle:6611 · swapHandMana:6614 · redrawHand:6626 · splitFate:6636 · castSelfTwin:6667 · castOwnTwin:6672 · atNextTurnStart:6691 · atTurnEnd:6692 · useAbilityOf:6696 · godLink:6741 · godUnlink:6756 · swapGraveMana:6767 · shieldForce:6776 · dynamo:6792 · shieldPlus:6803 · handPlay:6845 · revealTopUse:6881 · ninjaChange:6971 · payMana:6991 · nextUseDiscount:7003 · reorderGr:7006 · peekTopVivid:7019 · auraFromMana:7037 · gatherAuras:7051 · moveAuraToOtherGr:7052 · destroyHostAfterBlock:7072 · revealDistinctRaces:7081 · chooseUntap:7101 · countOlUse:7114 · grSummon:7122 · afterAttack:7133 · unlockHyper:7141 · drawWhenDestroyed:7146 · protectBelowChosen:7150 · ownerChoose:7157 · deckSpellDuel:7169 · stealSpells:7198 · noUntapWhileSource:7220 · pickEachCivFromGrave:7225 · revealMatching:7245 · doubleNextEnterTrigger:7270 · borrowAbilities:7273 · bottomThenEvolveSelf:7281 · skipNextUntap:7291 · shuffleElement:7298 · chooseNumber:7311 · numberFromChosen:7321 · lookAtHand:7326 · tapOrUntap:7331 · millFoeUntilCreature:7349 · civPick:7371 · echoFoeHand:7406 · popcorn:7436 · duelistLink:7461 · foeManaZero:7489 · breakAllButChosen:7492 · markLeaveIfAttacked:7498 · openToAttack:7501 · lockPair:7504 · bottomAndRevive:7511 · revealPerHit:7528 · holdTappedBySource:7535 · unblockedDynamoBreak:7538 · revealSpellToCast:7542 · foePicksMyHand:7559 · deckSameNameForChosen:7571 · colorlessExtraBreak:7576 · revealPick:7583 · handUnderCreature:7613 · formerAurasToHand:7627 · grPickSummon:7630 · formerUnderToHand:7649 · foeBuryFaceUp:7653 · putDragheartCreature:7672 · announce:7688 · loseGame:7691 · putSelfFromHand:7694 · fight:7697 · fightPair:7706 · gachinko:7743 · flipShieldFace:7771 · destroyAttackTarget:7777 · uncrossAll:7782 · millDestroyCheaper:7786 · crossFormerGears:7795 · askDiscardShield:7802 · swapBlocker:7811 · gearAndHost:7819 · forceBlock:7829 · conditional:7838 · chooseOne:7843 · lookAtTop:7877 · pickAttackTarget:7880 · redirectAttack:7896 · putSelfOnto:7911 · becomeChosen:7924 · lockAttackUpToChosenCost:7933 · enterFromGrave:7940 · castManaTwins:7943 · mekuraidDone:7979 · powerMod:7985 · grantKeyword:8008 · move:8034 · foeTappedToPile:8040 · millUntil:8046 · ownerSacrifice:8056 · bounce:8061 · toHand:8062 · shieldToHand:8063 · graveyardToHand:8064 · toMana:8065 · toGraveyard:8066 · toShield:8067 · toDeckBottom:8068 · toDeckTop:8069 · putIntoBattle:8070 · destroy:8072 · ignoreStayThisTurn:8083 · tap:8086 · untap:8093 · turnFaceDown:8100 · putSelfIntoBattle:8105 · warpSummon:8112 · shuffleDeck:8124 · graveToDeckBottom:8131 · keepOneEachToDeck:8154 · graveyardToDeck:8205 · refreshHandShields:8236 · selfUnder:8267 · underOrShieldPile:8280 · revealTopUseOr:8328 · peekTopUse:8345 · revealTopCard:8380 · playRevealed:8437 · soulRaid:8461 · removeOwnSeals:8463 · equipEvolveLink:8465 · awakenLink:8468 · shieldGamble:8471 · playFromHandFree:8491

### execMove
abyss:8664 · battle:8673 · under:8693 · deckTop:8696 · deckBottom:8708 · shieldTop:8710

### emit
CARD_DRAWN:9708 · CREATURE_SUMMONED:9714 · CREATURE_DESTROYED:9808 · CARD_MOVED:9859 · CREATURE_LEFT:9898 · ATTACK_DECLARED:9910 · CREATURE_TAPPED:9941 · SHIELD_LEFT:9956 · UNDER_LEFT:9971 · CARD_TARGETED:9978 · BLOCKED:9985 · BATTLE_WON:9999 · TURN_STARTED:10015 · TURN_ENDED:10018 · BROKE_SHIELDS:10021 · SHIELD_BROKEN:10029 · SHIELD_ADDED:10034 · CARD_DISCARDED:10041 · CARD_PLAYED:10068 · SPELL_CAST:10078

