---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10866行）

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
- L10861 **export** fn `cancelableSource`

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
- L8552 `useFree`
- L8599 `playFree`
- L8635 `becomeTopCreature`
- L8654 `execMove`
- L8796 `popTop`
- L8819 `faceUpShields`
- L8825 `removeFromShield`
- L8843 `placeOnShield`
- L8866 `putUnder`
- L8894 `deckLookReplaced`
- L8901 `underPlaced`
- L8907 `fireHyperspatialTriggers`
- L8922 `setTapped`
- L8931 `moveTo`
- L8941 `putEvolutionFree`
- L8988 `evolveTask`
- L8992 `putIntoBattle`
- L9014 `lookAtTop`
- L9182 `awakenLink`
- L9226 `equipEvolveLink`
- L9262 `splitGodLink`
- L9274 `unlink`
- L9296 `removeOwnSeals`
- L9331 `soulRaid`
- L9364 `stacked`
- L9372 `withTargets`
- L9570 `abilityTasks`
- L9586 `fireElementEntered`
- L9596 `doublesLeave`
- L9603 `turnTriggers`
- L9613 `superTriggerLocked`
- L9617 `triggerFrom`
- L9688 `addSimultaneousSubject`
- L9700 `untapCreature`
- L9716 `graveWatchers`
- L9720 `awake`
- L9725 `triggerOthers`
- L9733 `whoMatches`
- L9738 `emit`
- L10131 `random`
- L10137 `shuffle`
- L10152 `topOfDeck`
- L10157 `draw`
- L10219 `deckToGrave`
- L10229 `shieldStays`
- L10233 `moveCard`
- L10552 `deckLockedBy`
- L10557 `checkStateBased`
- L10622 `gameOver`
- L10648 `sendUnderToDeckBottom`
- L10663 `avertLossFromHand`
- L10686 `avertLossDestroySelf`
- L10741 `avertLossDestroyOwn`
- L10787 `avertLossUnder`
- L10803 `avertLoss`
- L10847 `name`
- L10855 `log`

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
draw:4140 · addManaFromDeck:4173 · addShieldFromDeck:4175 · choose:4183 · nextSummonDiscount:4188 · sealSelf:4199 · sealToDeckBottom:4202 · useTopIfNamed:4209 · eachChosen:4224 · openPack:4231 · swapShieldsDeck:4262 · castleToHand:4279 · enterOnCards:4294 · grSideways:4309 · grTopToMana:4316 · drawPerManaCivThenBottom:4323 · drawExtra:4331 · peekTopPlay:4334 · manaThenReveal:4346 · gStrikeUsed:4363 · kingCombine:4366 · gachinkoPlay:4378 · twinSpellsThenEnter:4400 · swapElementMana:4422 · markUsed:4449 · deckTopTo:4454 · revealUntilSameCost:4528 · discardRandom:4550 · discardSwap:4594 · faceDownShieldCards:4620 · topTwoAsShield:4630 · fightEach:4645 · offerTrigger:4656 · payTopCard:4659 · paidSummon:4691 · searchEvolveOntoSource:4746 · revealTopMulticolor:4766 · kingSpellDone:4773 · destroyDuplicates:4777 · seal:4795 · repeatSummonTriggers:4799 · parityLock:4806 · stackTwo:4816 · linkGods:4838 · lockSpellCost:4862 · gachinkoRepeat:4872 · revealDistinctTypes:4904 · markUsed:4925 · lockSpellCiv:4928 · graveAuraByDestroyedCost:4945 · grTopToBottom:4962 · untapFormerUnder:4974 · underRandomToGrave:4978 · discardUnder:4992 · optional:5058 · opponentMay:5068 · sBack:5072 · ifChosen:5083 · repeat:5088 · chooseDest:5126 · revealTopAll:5146 · revealUntil:5173 · revealPairByDiscard:5237 · returnThisSpell:5247 · soulRelease:5250 · winIfLastUnder:5268 · extraTurnPerTop:5276 · moveUnderMany:5283 · revealTopLure:5319 · markCreature:5347 · swapShieldDeckTop:5351 · splitPiles:5378 · raceTopThree:5402 · tuckUnder:5432 · flipAll:5449 · flipChosenPsychic:5460 · lockCostOfChosen:5475 · hyperPerChosenCost:5486 · equipChosenWeapon:5491 · attachGear:5516 · buzzRenda:5546 · upToTimes:5586 · magibomber:5596 · attachSelfToAttacker:5630 · lookAttachAura:5635 · grPerOtherAura:5671 · moveAura:5680 · grPerExcess:5687 · recastSelf:5692 · kirikoSpells:5705 · jojoMax:5745 · magiFight:5753 · auraFromGrave:5759 · blockedFoeDown:5765 · revealUntilDestroySmaller:5770 · tapManaQuake:5781 · revealFoePickBury:5805 · budgetPutFromManaGrave:5820 · revealAllRacePutOne:5844 · holdInHyperspatial:5869 · returnHeld:5874 · equipFromHyper:5882 · chooseRace:5908 · revealSpellsUnderSelf:5930 · castSpellUnderSelf:5942 · sabakiZ:5960 · tamaseedsBecomeCreatures:5966 · zeronLink:5969 · zeronBirth:5978 · zeroFoePower:5992 · civBury:5995 · buryOrdered:6020 · voidChoice:6035 · voidPut:6071 · crossSelf:6084 · mustAttackDestroy:6086 · underShield:6093 · crossToEvent:6111 · recross:6115 · yobinionFor:6130 · evolveOntoSelf:6141 · launcherE:6168 · shuffleShields:6199 · returnUnderOfChosen:6211 · deckUnderChosen:6221 · thrillingThree:6234 · lockAllBut:6242 · manual:6260 · extraTurn:6272 · foeTopCost:6279 · addRaceTurn:6288 · ifTopAll:6299 · flipAnyOwn:6306 · chosenOnTop:6317 · skipRestOfTurn:6322 · ownerTopOrBottom:6331 · chooseName:6344 · useOnce:6364 · zoneGate:6369 · dSwitchFlip:6371 · janken:6377 · evolvePerOwn:6416 · drawByIllustrator:6433 · putPerOwnCost:6447 · winGame:6456 · breakShields:6460 · selfAction:6463 · turnStatic:6527 · unlinkGod:6556 · playFree:6575 · cancelAttack:6594 · flipSelf:6604 · destroyTopCard:6628 · skipBattle:6646 · swapHandMana:6649 · redrawHand:6661 · splitFate:6671 · castSelfTwin:6702 · castOwnTwin:6707 · atNextTurnStart:6726 · atTurnEnd:6727 · useAbilityOf:6731 · godLink:6776 · godUnlink:6791 · swapGraveMana:6802 · shieldForce:6811 · dynamo:6827 · shieldPlus:6838 · handPlay:6880 · revealTopUse:6916 · ninjaChange:7006 · payMana:7026 · nextUseDiscount:7038 · reorderGr:7041 · peekTopVivid:7054 · auraFromMana:7072 · gatherAuras:7086 · moveAuraToOtherGr:7087 · destroyHostAfterBlock:7107 · revealDistinctRaces:7116 · chooseUntap:7136 · countOlUse:7149 · grSummon:7157 · afterAttack:7168 · unlockHyper:7176 · drawWhenDestroyed:7181 · protectBelowChosen:7185 · ownerChoose:7192 · deckSpellDuel:7204 · stealSpells:7233 · noUntapWhileSource:7255 · pickEachCivFromGrave:7260 · revealMatching:7280 · doubleNextEnterTrigger:7305 · borrowAbilities:7308 · bottomThenEvolveSelf:7316 · skipNextUntap:7326 · shuffleElement:7333 · chooseNumber:7346 · numberFromChosen:7356 · lookAtHand:7361 · tapOrUntap:7366 · millFoeUntilCreature:7384 · civPick:7406 · echoFoeHand:7441 · popcorn:7471 · duelistLink:7496 · foeManaZero:7524 · breakAllButChosen:7527 · markLeaveIfAttacked:7533 · openToAttack:7536 · lockPair:7539 · bottomAndRevive:7546 · revealPerHit:7563 · holdTappedBySource:7570 · unblockedDynamoBreak:7573 · revealSpellToCast:7577 · foePicksMyHand:7594 · deckSameNameForChosen:7606 · colorlessExtraBreak:7611 · revealPick:7618 · handUnderCreature:7648 · formerAurasToHand:7662 · grPickSummon:7665 · formerUnderToHand:7684 · foeBuryFaceUp:7688 · putDragheartCreature:7707 · announce:7723 · loseGame:7726 · putSelfFromHand:7729 · fight:7732 · fightPair:7741 · gachinko:7778 · flipShieldFace:7806 · destroyAttackTarget:7812 · uncrossAll:7817 · millDestroyCheaper:7821 · crossFormerGears:7830 · askDiscardShield:7837 · swapBlocker:7846 · gearAndHost:7854 · forceBlock:7864 · conditional:7873 · chooseOne:7878 · lookAtTop:7912 · pickAttackTarget:7915 · redirectAttack:7931 · putSelfOnto:7946 · becomeChosen:7959 · lockAttackUpToChosenCost:7968 · enterFromGrave:7975 · castManaTwins:7978 · mekuraidDone:8014 · powerMod:8020 · grantKeyword:8043 · move:8069 · foeTappedToPile:8075 · millUntil:8081 · ownerSacrifice:8091 · bounce:8096 · toHand:8097 · shieldToHand:8098 · graveyardToHand:8099 · toMana:8100 · toGraveyard:8101 · toShield:8102 · toDeckBottom:8103 · toDeckTop:8104 · putIntoBattle:8105 · destroy:8107 · ignoreStayThisTurn:8118 · tap:8121 · untap:8128 · turnFaceDown:8135 · putSelfIntoBattle:8140 · warpSummon:8147 · shuffleDeck:8159 · graveToDeckBottom:8166 · keepOneEachToDeck:8189 · graveyardToDeck:8240 · refreshHandShields:8271 · selfUnder:8302 · underOrShieldPile:8315 · revealTopUseOr:8363 · peekTopUse:8380 · revealTopCard:8415 · playRevealed:8472 · soulRaid:8496 · removeOwnSeals:8498 · equipEvolveLink:8500 · awakenLink:8503 · shieldGamble:8506 · playFromHandFree:8526

### execMove
abyss:8699 · battle:8708 · under:8728 · deckTop:8731 · deckBottom:8743 · shieldTop:8745

### emit
CARD_DRAWN:9744 · CREATURE_SUMMONED:9750 · CREATURE_DESTROYED:9844 · CARD_MOVED:9895 · CREATURE_LEFT:9934 · ATTACK_DECLARED:9946 · CREATURE_TAPPED:9977 · SHIELD_LEFT:9992 · UNDER_LEFT:10007 · CARD_TARGETED:10014 · BLOCKED:10021 · BATTLE_WON:10035 · TURN_STARTED:10051 · TURN_ENDED:10054 · BROKE_SHIELDS:10057 · SHIELD_BROKEN:10065 · SHIELD_ADDED:10070 · CARD_DISCARDED:10077 · CARD_PLAYED:10104 · SPELL_CAST:10114

