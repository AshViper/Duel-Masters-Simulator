---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10816行）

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
- L10811 **export** fn `cancelableSource`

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
- L8510 `useFree`
- L8557 `playFree`
- L8593 `becomeTopCreature`
- L8612 `execMove`
- L8754 `popTop`
- L8777 `faceUpShields`
- L8783 `removeFromShield`
- L8801 `placeOnShield`
- L8824 `putUnder`
- L8852 `deckLookReplaced`
- L8859 `underPlaced`
- L8865 `fireHyperspatialTriggers`
- L8880 `setTapped`
- L8889 `moveTo`
- L8899 `putEvolutionFree`
- L8946 `evolveTask`
- L8950 `putIntoBattle`
- L8972 `lookAtTop`
- L9140 `awakenLink`
- L9184 `equipEvolveLink`
- L9220 `splitGodLink`
- L9232 `unlink`
- L9254 `removeOwnSeals`
- L9289 `soulRaid`
- L9322 `stacked`
- L9330 `withTargets`
- L9527 `abilityTasks`
- L9543 `fireElementEntered`
- L9553 `doublesLeave`
- L9560 `turnTriggers`
- L9570 `superTriggerLocked`
- L9574 `triggerFrom`
- L9644 `addSimultaneousSubject`
- L9656 `untapCreature`
- L9672 `graveWatchers`
- L9676 `awake`
- L9681 `triggerOthers`
- L9689 `whoMatches`
- L9694 `emit`
- L10087 `random`
- L10093 `shuffle`
- L10108 `topOfDeck`
- L10113 `draw`
- L10175 `deckToGrave`
- L10185 `shieldStays`
- L10189 `moveCard`
- L10502 `deckLockedBy`
- L10507 `checkStateBased`
- L10572 `gameOver`
- L10598 `sendUnderToDeckBottom`
- L10613 `avertLossFromHand`
- L10636 `avertLossDestroySelf`
- L10691 `avertLossDestroyOwn`
- L10737 `avertLossUnder`
- L10753 `avertLoss`
- L10797 `name`
- L10805 `log`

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
draw:4140 · addManaFromDeck:4173 · addShieldFromDeck:4175 · choose:4183 · nextSummonDiscount:4188 · sealSelf:4199 · sealToDeckBottom:4202 · useTopIfNamed:4209 · eachChosen:4224 · openPack:4231 · swapShieldsDeck:4262 · castleToHand:4279 · enterOnCards:4294 · grSideways:4309 · grTopToMana:4316 · drawPerManaCivThenBottom:4323 · drawExtra:4331 · peekTopPlay:4334 · manaThenReveal:4346 · gStrikeUsed:4363 · kingCombine:4366 · gachinkoPlay:4378 · twinSpellsThenEnter:4400 · swapElementMana:4422 · markUsed:4449 · deckTopTo:4454 · revealUntilSameCost:4527 · discardRandom:4549 · discardSwap:4593 · faceDownShieldCards:4619 · topTwoAsShield:4629 · fightEach:4644 · payTopCard:4655 · paidSummon:4686 · searchEvolveOntoSource:4741 · revealTopMulticolor:4761 · kingSpellDone:4768 · destroyDuplicates:4772 · seal:4790 · repeatSummonTriggers:4794 · parityLock:4801 · stackTwo:4811 · linkGods:4833 · lockSpellCost:4857 · gachinkoRepeat:4867 · revealDistinctTypes:4899 · markUsed:4920 · lockSpellCiv:4923 · graveAuraByDestroyedCost:4940 · grTopToBottom:4957 · untapFormerUnder:4969 · underRandomToGrave:4973 · discardUnder:4987 · optional:5053 · opponentMay:5063 · sBack:5067 · ifChosen:5078 · repeat:5083 · chooseDest:5121 · revealTopAll:5141 · revealUntil:5168 · revealPairByDiscard:5231 · returnThisSpell:5241 · soulRelease:5244 · winIfLastUnder:5262 · extraTurnPerTop:5270 · moveUnderMany:5277 · revealTopLure:5313 · markCreature:5341 · swapShieldDeckTop:5345 · splitPiles:5372 · raceTopThree:5396 · tuckUnder:5426 · flipAll:5443 · flipChosenPsychic:5454 · lockCostOfChosen:5469 · hyperPerChosenCost:5480 · equipChosenWeapon:5485 · attachGear:5510 · buzzRenda:5540 · upToTimes:5580 · magibomber:5590 · attachSelfToAttacker:5624 · lookAttachAura:5629 · grPerOtherAura:5665 · moveAura:5674 · grPerExcess:5681 · recastSelf:5686 · kirikoSpells:5699 · jojoMax:5739 · magiFight:5747 · auraFromGrave:5753 · blockedFoeDown:5759 · revealUntilDestroySmaller:5764 · tapManaQuake:5775 · revealFoePickBury:5799 · budgetPutFromManaGrave:5814 · revealAllRacePutOne:5838 · holdInHyperspatial:5863 · returnHeld:5868 · equipFromHyper:5876 · chooseRace:5902 · revealSpellsUnderSelf:5924 · castSpellUnderSelf:5936 · sabakiZ:5954 · tamaseedsBecomeCreatures:5960 · zeronLink:5963 · zeronBirth:5972 · zeroFoePower:5986 · civBury:5989 · buryOrdered:6014 · voidChoice:6029 · voidPut:6065 · crossSelf:6078 · mustAttackDestroy:6080 · underShield:6087 · crossToEvent:6105 · recross:6109 · yobinionFor:6124 · evolveOntoSelf:6135 · launcherE:6162 · thrillingThree:6193 · lockAllBut:6201 · manual:6219 · extraTurn:6231 · foeTopCost:6238 · addRaceTurn:6247 · ifTopAll:6258 · flipAnyOwn:6265 · chosenOnTop:6276 · skipRestOfTurn:6281 · ownerTopOrBottom:6290 · chooseName:6303 · useOnce:6323 · zoneGate:6328 · dSwitchFlip:6330 · janken:6336 · evolvePerOwn:6375 · drawByIllustrator:6392 · putPerOwnCost:6406 · winGame:6415 · breakShields:6419 · selfAction:6422 · turnStatic:6486 · unlinkGod:6515 · playFree:6534 · cancelAttack:6553 · flipSelf:6563 · destroyTopCard:6587 · skipBattle:6605 · swapHandMana:6608 · redrawHand:6620 · splitFate:6630 · castSelfTwin:6661 · castOwnTwin:6666 · atNextTurnStart:6685 · atTurnEnd:6686 · useAbilityOf:6690 · godLink:6735 · godUnlink:6750 · swapGraveMana:6761 · shieldForce:6770 · dynamo:6786 · shieldPlus:6797 · handPlay:6839 · revealTopUse:6875 · ninjaChange:6965 · payMana:6985 · nextUseDiscount:6997 · reorderGr:7000 · peekTopVivid:7013 · auraFromMana:7031 · gatherAuras:7045 · moveAuraToOtherGr:7046 · destroyHostAfterBlock:7066 · revealDistinctRaces:7075 · chooseUntap:7095 · countOlUse:7108 · grSummon:7116 · afterAttack:7127 · unlockHyper:7135 · drawWhenDestroyed:7140 · protectBelowChosen:7144 · ownerChoose:7151 · deckSpellDuel:7163 · stealSpells:7192 · noUntapWhileSource:7214 · pickEachCivFromGrave:7219 · revealMatching:7239 · doubleNextEnterTrigger:7264 · borrowAbilities:7267 · bottomThenEvolveSelf:7275 · skipNextUntap:7285 · shuffleElement:7292 · chooseNumber:7305 · numberFromChosen:7315 · lookAtHand:7320 · tapOrUntap:7325 · millFoeUntilCreature:7343 · civPick:7365 · echoFoeHand:7400 · popcorn:7430 · duelistLink:7455 · foeManaZero:7483 · breakAllButChosen:7486 · markLeaveIfAttacked:7492 · openToAttack:7495 · lockPair:7498 · bottomAndRevive:7505 · revealPerHit:7522 · holdTappedBySource:7529 · unblockedDynamoBreak:7532 · revealSpellToCast:7536 · foePicksMyHand:7553 · deckSameNameForChosen:7565 · colorlessExtraBreak:7570 · revealPick:7577 · handUnderCreature:7607 · formerAurasToHand:7621 · grPickSummon:7624 · formerUnderToHand:7643 · foeBuryFaceUp:7647 · putDragheartCreature:7666 · announce:7682 · loseGame:7685 · putSelfFromHand:7688 · fight:7691 · fightPair:7700 · gachinko:7737 · flipShieldFace:7765 · destroyAttackTarget:7771 · uncrossAll:7776 · millDestroyCheaper:7780 · crossFormerGears:7789 · askDiscardShield:7796 · swapBlocker:7805 · gearAndHost:7813 · forceBlock:7823 · conditional:7832 · chooseOne:7837 · lookAtTop:7871 · pickAttackTarget:7874 · redirectAttack:7890 · putSelfOnto:7905 · becomeChosen:7918 · lockAttackUpToChosenCost:7927 · enterFromGrave:7934 · castManaTwins:7937 · mekuraidDone:7973 · powerMod:7979 · grantKeyword:8002 · move:8028 · foeTappedToPile:8034 · millUntil:8040 · ownerSacrifice:8050 · bounce:8055 · toHand:8056 · shieldToHand:8057 · graveyardToHand:8058 · toMana:8059 · toGraveyard:8060 · toShield:8061 · toDeckBottom:8062 · toDeckTop:8063 · putIntoBattle:8064 · destroy:8066 · ignoreStayThisTurn:8077 · tap:8080 · untap:8086 · turnFaceDown:8093 · putSelfIntoBattle:8098 · warpSummon:8105 · shuffleDeck:8117 · graveToDeckBottom:8124 · keepOneEachToDeck:8147 · graveyardToDeck:8198 · refreshHandShields:8229 · selfUnder:8260 · underOrShieldPile:8273 · revealTopUseOr:8321 · peekTopUse:8338 · revealTopCard:8373 · playRevealed:8430 · soulRaid:8454 · removeOwnSeals:8456 · equipEvolveLink:8458 · awakenLink:8461 · shieldGamble:8464 · playFromHandFree:8484

### execMove
abyss:8657 · battle:8666 · under:8686 · deckTop:8689 · deckBottom:8701 · shieldTop:8703

### emit
CARD_DRAWN:9700 · CREATURE_SUMMONED:9706 · CREATURE_DESTROYED:9800 · CARD_MOVED:9851 · CREATURE_LEFT:9890 · ATTACK_DECLARED:9902 · CREATURE_TAPPED:9933 · SHIELD_LEFT:9948 · UNDER_LEFT:9963 · CARD_TARGETED:9970 · BLOCKED:9977 · BATTLE_WON:9991 · TURN_STARTED:10007 · TURN_ENDED:10010 · BROKE_SHIELDS:10013 · SHIELD_BROKEN:10021 · SHIELD_ADDED:10026 · CARD_DISCARDED:10033 · CARD_PLAYED:10060 · SPELL_CAST:10070

