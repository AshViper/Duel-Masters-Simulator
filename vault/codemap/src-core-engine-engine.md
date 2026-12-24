---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10950行）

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
- L10945 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L783 `chargeMana`
- L796 `auraAttached`
- L806 `playCard`
- L921 `picksOwnShields`
- L927 `playAlt`
- L947 `payAlt`
- L1037 `battleBonus`
- L1056 `attack`
- L1094 `respond`
- L1117 `run`
- L1153 `insertFront`
- L1157 `flushTriggers`
- L1178 `faceDownUntapped`
- L1182 `offerHandTriggers`
- L1239 `pickManaToUntap`
- L1255 `gateCandidates`
- L1262 `gateReady`
- L1272 `fireZoneGates`
- L1288 `execZoneGate`
- L1331 `addTrigger`
- L1336 `execPickTrigger`
- L1362 `takeResponse`
- L1369 `holdDiscard`
- L1382 `noteUse`
- L1387 `effectTasks`
- L1392 `exec`
- L3159 `hasShieldTrigger`
- L3165 `execShieldTrigger`
- L3225 `spellTriggerGranted`
- L3232 `chosenCount`
- L3239 `conditionalTrigger`
- L3248 `execAttackSwap`
- L3332 `carryAttackCount`
- L3341 `stackFromBattle`
- L3372 `execCommandUnseal`
- L3429 `finalField`
- L3435 `sealsLocked`
- L3444 `sealCard`
- L3463 `afterSealRemoved`
- L3491 `crossGear`
- L3498 `godLinkHeads`
- L3517 `linkGod`
- L3528 `checkForcedAttack`
- L3534 `gearFromUnder`
- L3551 `godHead`
- L3555 `execLeave`
- L4081 `payCandidates`
- L4143 `discardingPlayer`
- L4149 `execEffect`
- L8612 `useFree`
- L8659 `playFree`
- L8695 `becomeTopCreature`
- L8714 `execMove`
- L8856 `popTop`
- L8879 `faceUpShields`
- L8885 `removeFromShield`
- L8903 `placeOnShield`
- L8926 `putUnder`
- L8954 `deckLookReplaced`
- L8961 `underPlaced`
- L8967 `fireHyperspatialTriggers`
- L8982 `setTapped`
- L8991 `moveTo`
- L9001 `putEvolutionFree`
- L9048 `evolveTask`
- L9052 `putIntoBattle`
- L9074 `lookAtTop`
- L9243 `awakenLink`
- L9287 `equipEvolveLink`
- L9323 `splitGodLink`
- L9335 `unlink`
- L9357 `removeOwnSeals`
- L9392 `soulRaid`
- L9425 `stacked`
- L9433 `withTargets`
- L9631 `abilityTasks`
- L9647 `fireElementEntered`
- L9657 `doublesLeave`
- L9664 `turnTriggers`
- L9674 `superTriggerLocked`
- L9678 `triggerFrom`
- L9749 `addSimultaneousSubject`
- L9761 `untapCreature`
- L9777 `graveWatchers`
- L9781 `awake`
- L9786 `triggerOthers`
- L9794 `whoMatches`
- L9799 `emit`
- L10189 `random`
- L10195 `shuffle`
- L10210 `shuffled`
- L10220 `topOfDeck`
- L10225 `draw`
- L10287 `deckToGrave`
- L10297 `shieldStays`
- L10301 `gachinkoWonBy`
- L10308 `tapPay`
- L10316 `moveCard`
- L10640 `deckLockedBy`
- L10645 `checkStateBased`
- L10710 `gameOver`
- L10736 `sendUnderToDeckBottom`
- L10751 `avertLossFromHand`
- L10774 `avertLossDestroySelf`
- L10829 `avertLossDestroyOwn`
- L10875 `avertLossUnder`
- L10891 `avertLoss`
- L10931 `name`
- L10939 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1395 · elseMana:1399 · costPick:1409 · turnSwitch:1431 · effect:1435 · denyTriggers:1472 · confirmOptional:1492 · castSpell:1512 · spellToGrave:1630 · enterBattle:1835 · leave:2230 · commandUnseal:2238 · attackSwap:2241 · attackSwapOrder:2244 · pickTrigger:2257 · stepTrigger:2260 · abilityEnd:2285 · kirifudash:2288 · attackEnd:2304 · linkRelease:2347 · hyperize:2365 · blockStep:2386 · attackResolve:2417 · directAttack:2446 · battle:2452 · battleWon:2698 · beforeBreak:2702 · breakShields:2714 · shieldTrigger:3136 · orderShieldTriggers:3139

### execLeave
stay:3699 · foeTopParity:3702 · discardSelf:3720 · effects:3723 · flipSource:3726 · foeBreaksShield:3732 · releaseCellToHyper:3736 · tapSource:3749 · tapSelf:3752 · underSource:3755 · millCheck:3758 · shedUnder:3770 · underToDeckBottom:3785 · gearBack:3795 · awakenSelf:3805 · unflip:3808 · shedTop:3822 · seal:3836 · escape:3845 · selfToMana:3855 · destroySelf:3858 · shieldToGrave:3861 · forbiddenCores:3876 · detachGear:3886 · faceUpShieldDown:3891 · faceUpShieldToGrave:3902 · avertCost:3920 · payCards:3953 · destroyOther:3993

### execEffect
draw:4159 · addManaFromDeck:4192 · addShieldFromDeck:4194 · choose:4202 · nextSummonDiscount:4207 · sealSelf:4218 · sealToDeckBottom:4221 · useTopIfNamed:4228 · eachChosen:4243 · openPack:4250 · swapShieldsDeck:4281 · castleToHand:4298 · enterOnCards:4313 · grSideways:4328 · grTopToMana:4335 · drawPerManaCivThenBottom:4342 · drawExtra:4350 · peekTopPlay:4353 · manaThenReveal:4365 · gStrikeUsed:4382 · kingCombine:4385 · gachinkoPlay:4401 · twinSpellsThenEnter:4423 · swapElementMana:4445 · markUsed:4472 · deckTopTo:4477 · revealUntilSameCost:4551 · discardRandom:4573 · discardSwap:4617 · faceDownShieldCards:4643 · topTwoAsShield:4653 · fightEach:4668 · offerTrigger:4679 · payTopCard:4682 · paidSummon:4714 · searchEvolveOntoSource:4769 · revealTopMulticolor:4789 · kingSpellDone:4796 · destroyDuplicates:4800 · seal:4818 · repeatSummonTriggers:4822 · parityLock:4829 · stackTwo:4839 · linkGods:4861 · lockSpellCost:4885 · gachinkoRepeat:4895 · revealDistinctTypes:4929 · markUsed:4950 · lockSpellCiv:4953 · graveAuraByDestroyedCost:4970 · grTopToBottom:4987 · untapFormerUnder:4999 · underRandomToGrave:5003 · discardUnder:5017 · optional:5083 · opponentMay:5093 · sBack:5097 · ifChosen:5108 · repeat:5113 · chooseDest:5153 · revealTopAll:5173 · revealUntil:5200 · revealPairByDiscard:5264 · returnThisSpell:5274 · soulRelease:5277 · winIfLastUnder:5295 · extraTurnPerTop:5303 · moveUnderMany:5310 · revealTopLure:5346 · markCreature:5374 · swapShieldDeckTop:5378 · splitPiles:5405 · raceTopThree:5429 · tuckUnder:5459 · flipAll:5476 · flipChosenPsychic:5487 · lockCostOfChosen:5502 · hyperPerChosenCost:5513 · equipChosenWeapon:5518 · attachGear:5543 · buzzRenda:5573 · upToTimes:5613 · magibomber:5623 · attachSelfToAttacker:5657 · lookAttachAura:5662 · grPerOtherAura:5698 · moveAura:5707 · grPerExcess:5714 · recastSelf:5719 · kirikoSpells:5732 · jojoMax:5772 · magiFight:5780 · auraFromGrave:5786 · blockedFoeDown:5792 · revealUntilDestroySmaller:5797 · tapManaQuake:5808 · revealFoePickBury:5832 · budgetPutFromManaGrave:5847 · revealAllRacePutOne:5871 · holdInHyperspatial:5896 · returnHeld:5901 · equipFromHyper:5909 · chooseRace:5935 · revealSpellsUnderSelf:5957 · castSpellUnderSelf:5969 · sabakiZ:5987 · tamaseedsBecomeCreatures:5993 · zeronLink:5996 · zeronBirth:6005 · zeroFoePower:6019 · civBury:6022 · buryOrdered:6047 · voidChoice:6062 · voidPut:6098 · crossSelf:6111 · mustAttackDestroy:6113 · underShield:6120 · crossToEvent:6138 · recross:6142 · yobinionFor:6157 · evolveOntoSelf:6168 · launcherE:6195 · returnBattlers:6226 · stripAllUnder:6232 · shuffleShields:6242 · returnUnderOfChosen:6254 · deckUnderChosen:6264 · thrillingThree:6277 · lockAllBut:6285 · manual:6303 · extraTurn:6315 · foeTopCost:6322 · addCivTurn:6331 · addRaceTurn:6335 · ifTopAll:6346 · flipAnyOwn:6353 · chosenOnTop:6364 · skipRestOfTurn:6369 · ownerTopOrBottom:6378 · chooseName:6391 · useOnce:6411 · zoneGate:6416 · dSwitchFlip:6418 · janken:6424 · evolvePerOwn:6463 · drawByIllustrator:6480 · putPerOwnCost:6494 · winGame:6503 · breakShields:6507 · selfAction:6510 · turnStatic:6574 · unlinkGod:6603 · playFree:6622 · cancelAttack:6641 · flipSelf:6651 · destroyTopCard:6675 · skipBattle:6693 · swapHandMana:6696 · redrawHand:6708 · splitFate:6718 · castSelfTwin:6749 · castOwnTwin:6754 · atNextTurnStart:6773 · atTurnEnd:6774 · useAbilityOf:6778 · godLink:6823 · godUnlink:6838 · swapGraveMana:6849 · shieldForce:6858 · dynamo:6874 · shieldPlus:6885 · handPlay:6927 · revealTopUse:6963 · ninjaChange:7053 · payMana:7073 · nextUseDiscount:7085 · reorderGr:7088 · peekTopVivid:7101 · auraFromMana:7119 · gatherAuras:7133 · moveAuraToOtherGr:7134 · destroyHostAfterBlock:7154 · revealDistinctRaces:7163 · chooseUntap:7183 · countOlUse:7196 · grSummon:7204 · afterAttack:7215 · unlockHyper:7223 · drawWhenDestroyed:7228 · protectBelowChosen:7232 · ownerChoose:7239 · deckSpellDuel:7251 · stealSpells:7280 · noUntapWhileSource:7302 · pickEachCivFromGrave:7307 · revealMatching:7327 · doubleNextEnterTrigger:7352 · borrowAbilities:7355 · bottomThenEvolveSelf:7363 · skipNextUntap:7373 · shuffleElement:7380 · chooseNumber:7393 · numberFromChosen:7403 · lookAtHand:7408 · tapOrUntap:7413 · millFoeUntilCreature:7431 · civPick:7453 · echoFoeHand:7488 · popcorn:7518 · duelistLink:7543 · foeManaZero:7571 · breakAllButChosen:7574 · markLeaveIfAttacked:7580 · openToAttack:7583 · lockPair:7586 · bottomAndRevive:7593 · revealPerHit:7610 · holdTappedBySource:7617 · unblockedDynamoBreak:7620 · revealSpellToCast:7624 · foePicksMyHand:7641 · deckSameNameForChosen:7653 · colorlessExtraBreak:7658 · revealPick:7665 · handUnderCreature:7695 · formerAurasToHand:7709 · grPickSummon:7712 · formerUnderToHand:7731 · foeBuryFaceUp:7735 · putDragheartCreature:7754 · announce:7770 · loseGame:7773 · putSelfFromHand:7776 · fight:7779 · fightPair:7788 · gachinko:7825 · flipShieldFace:7854 · destroyAttackTarget:7860 · uncrossAll:7865 · millDestroyCheaper:7869 · crossFormerGears:7878 · askDiscardShield:7885 · swapBlocker:7894 · gearAndHost:7902 · forceBlock:7912 · conditional:7921 · chooseOne:7926 · lookAtTop:7960 · pickAttackTarget:7963 · redirectAttack:7979 · putSelfOnto:7994 · becomeChosen:8007 · lockAttackUpToChosenCost:8016 · enterFromGrave:8023 · castManaTwins:8026 · mekuraidDone:8062 · powerMod:8068 · grantKeyword:8091 · move:8117 · foeTappedToPile:8123 · millUntil:8129 · ownerSacrifice:8139 · bounce:8144 · toHand:8145 · shieldToHand:8146 · graveyardToHand:8147 · toMana:8148 · toGraveyard:8149 · toShield:8150 · toDeckBottom:8151 · toDeckTop:8152 · putIntoBattle:8153 · destroy:8155 · ignoreStayThisTurn:8166 · tap:8169 · untap:8176 · turnFaceDown:8183 · putSelfIntoBattle:8188 · warpSummon:8195 · shuffleDeck:8207 · graveToDeckBottom:8214 · keepOneEachToDeck:8237 · graveyardToDeck:8288 · refreshHandShields:8319 · selfUnder:8350 · underOrShieldPile:8363 · revealTopUseOr:8411 · peekTopUse:8428 · powerPerTop:8463 · revealTopCard:8470 · playRevealed:8532 · soulRaid:8556 · removeOwnSeals:8558 · equipEvolveLink:8560 · awakenLink:8563 · shieldGamble:8566 · playFromHandFree:8586

### execMove
abyss:8759 · battle:8768 · under:8788 · deckTop:8791 · deckBottom:8803 · shieldTop:8805

### emit
CARD_DRAWN:9805 · CREATURE_SUMMONED:9811 · CREATURE_DESTROYED:9905 · CARD_MOVED:9956 · CREATURE_LEFT:9996 · ATTACK_DECLARED:10008 · CREATURE_TAPPED:10039 · SHIELD_LEFT:10054 · UNDER_LEFT:10069 · CARD_TARGETED:10076 · BLOCKED:10083 · BATTLE_WON:10092 · TURN_STARTED:10109 · TURN_ENDED:10112 · BROKE_SHIELDS:10115 · SHIELD_BROKEN:10123 · SHIELD_ADDED:10128 · CARD_DISCARDED:10135 · CARD_PLAYED:10162 · SPELL_CAST:10172

