---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11089行）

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
- L11084 **export** fn `cancelableSource`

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
- L1336 `gachinkoCost`
- L1341 `gachinkoBottom`
- L1347 `addTrigger`
- L1352 `execPickTrigger`
- L1378 `takeResponse`
- L1385 `holdDiscard`
- L1398 `noteUse`
- L1403 `effectTasks`
- L1408 `exec`
- L3185 `hasShieldTrigger`
- L3191 `execShieldTrigger`
- L3251 `spellTriggerGranted`
- L3258 `chosenCount`
- L3265 `conditionalTrigger`
- L3274 `execAttackSwap`
- L3358 `carryAttackCount`
- L3367 `stackFromBattle`
- L3398 `execCommandUnseal`
- L3455 `finalField`
- L3461 `sealsLocked`
- L3470 `sealCard`
- L3489 `afterSealRemoved`
- L3517 `crossGear`
- L3524 `godLinkHeads`
- L3543 `linkGod`
- L3554 `checkForcedAttack`
- L3560 `gearFromUnder`
- L3577 `godHead`
- L3581 `execLeave`
- L4140 `payCandidates`
- L4203 `discardingPlayer`
- L4209 `execEffect`
- L8704 `useFree`
- L8751 `playFree`
- L8787 `becomeTopCreature`
- L8806 `execMove`
- L8948 `popTop`
- L8971 `faceUpShields`
- L8977 `removeFromShield`
- L8996 `selfUntargetable`
- L9003 `placeOnShield`
- L9026 `putUnder`
- L9054 `deckLookReplaced`
- L9061 `underPlaced`
- L9067 `fireHyperspatialTriggers`
- L9082 `setTapped`
- L9091 `moveTo`
- L9101 `putEvolutionFree`
- L9148 `evolveTask`
- L9152 `putIntoBattle`
- L9174 `lookAtTop`
- L9343 `awakenLink`
- L9387 `equipEvolveLink`
- L9423 `splitGodLink`
- L9435 `unlink`
- L9457 `removeOwnSeals`
- L9492 `soulRaid`
- L9525 `stacked`
- L9533 `withTargets`
- L9732 `abilityTasks`
- L9748 `fireElementEntered`
- L9758 `doublesLeave`
- L9765 `turnTriggers`
- L9775 `superTriggerLocked`
- L9779 `triggerFrom`
- L9868 `addSimultaneousSubject`
- L9880 `untapCreature`
- L9896 `graveWatchers`
- L9900 `awake`
- L9905 `triggerOthers`
- L9913 `whoMatches`
- L9918 `emit`
- L10309 `random`
- L10315 `shuffle`
- L10330 `shuffled`
- L10340 `topOfDeck`
- L10345 `draw`
- L10407 `deckToGrave`
- L10417 `shieldStays`
- L10421 `gachinkoWonBy`
- L10428 `tapPay`
- L10436 `moveCard`
- L10779 `deckLockedBy`
- L10784 `checkStateBased`
- L10849 `gameOver`
- L10875 `sendUnderToDeckBottom`
- L10890 `avertLossFromHand`
- L10913 `avertLossDestroySelf`
- L10968 `avertLossDestroyOwn`
- L11014 `avertLossUnder`
- L11030 `avertLoss`
- L11070 `name`
- L11078 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1852 · leave:2248 · commandUnseal:2256 · attackSwap:2259 · attackSwapOrder:2262 · pickTrigger:2275 · stepTrigger:2278 · abilityEnd:2303 · kirifudash:2306 · attackEnd:2322 · linkRelease:2365 · hyperize:2383 · blockStep:2404 · attackResolve:2435 · directAttack:2464 · battle:2470 · battleWon:2719 · beforeBreak:2728 · breakShields:2740 · shieldTrigger:3162 · orderShieldTriggers:3165

### execLeave
stay:3743 · foeTopParity:3746 · discardSelf:3764 · effects:3767 · flipSource:3770 · foeBreaksShield:3776 · releaseCellToHyper:3780 · tapSource:3793 · tapSelf:3796 · underSource:3799 · millCheck:3802 · shedUnder:3814 · underToDeckBottom:3829 · gearBack:3839 · awakenSelf:3849 · unflip:3852 · shedTop:3866 · seal:3880 · escape:3889 · selfToMana:3899 · destroySelf:3902 · shieldToGrave:3905 · forbiddenCores:3920 · detachGear:3930 · faceUpShieldDown:3935 · faceUpShieldToGrave:3946 · avertCost:3964 · payCards:3997 · destroyOther:4037

### execEffect
draw:4219 · addManaFromDeck:4252 · addShieldFromDeck:4254 · choose:4262 · nextSummonDiscount:4267 · sealSelf:4278 · sealToDeckBottom:4281 · useTopIfNamed:4288 · eachChosen:4303 · openPack:4310 · swapShieldsDeck:4341 · castleToHand:4358 · enterOnCards:4373 · grSideways:4388 · grTopToMana:4395 · drawPerManaCivThenBottom:4402 · drawExtra:4410 · peekTopPlay:4413 · manaThenReveal:4425 · gStrikeUsed:4442 · kingCombine:4445 · gachinkoPlay:4461 · twinSpellsThenEnter:4483 · swapElementMana:4505 · markUsed:4532 · deckTopTo:4537 · revealUntilSameCost:4611 · discardRandom:4633 · discardSwap:4678 · faceDownShieldCards:4704 · topTwoAsShield:4714 · fightEach:4729 · offerTrigger:4740 · payTopCard:4743 · paidSummon:4775 · searchEvolveOntoSource:4830 · revealTopMulticolor:4850 · kingSpellDone:4857 · destroyDuplicates:4861 · seal:4879 · repeatSummonTriggers:4883 · parityLock:4890 · stackTwo:4900 · linkGods:4922 · lockSpellCost:4946 · gachinkoRepeat:4956 · revealDistinctTypes:4990 · markUsed:5011 · lockSpellCiv:5014 · graveAuraByDestroyedCost:5031 · grTopToBottom:5048 · untapFormerUnder:5060 · underRandomToGrave:5064 · discardUnder:5078 · optional:5144 · opponentMay:5154 · sBack:5158 · ifChosen:5169 · repeat:5174 · chooseDest:5216 · revealTopAll:5236 · revealUntil:5263 · revealPairByDiscard:5331 · returnThisSpell:5341 · soulRelease:5347 · winIfLastUnder:5365 · extraTurnPerTop:5373 · moveUnderMany:5380 · revealTopLure:5416 · markCreature:5444 · swapShieldDeckTop:5448 · splitPiles:5475 · raceTopThree:5499 · tuckUnder:5529 · flipAll:5546 · flipChosenPsychic:5557 · lockCostOfChosen:5572 · hyperPerChosenCost:5583 · equipChosenWeapon:5588 · attachGear:5613 · buzzRenda:5643 · upToTimes:5683 · magibomber:5693 · attachSelfToAttacker:5727 · lookAttachAura:5732 · grPerOtherAura:5768 · moveAura:5777 · grPerExcess:5784 · recastSelf:5789 · kirikoSpells:5802 · jojoMax:5842 · magiFight:5850 · auraFromGrave:5856 · blockedFoeDown:5862 · revealUntilDestroySmaller:5867 · tapManaQuake:5878 · revealFoePickBury:5902 · budgetPutFromManaGrave:5917 · revealAllRacePutOne:5941 · holdInHyperspatial:5966 · returnHeld:5971 · equipFromHyper:5979 · chooseRace:6005 · revealSpellsUnderSelf:6027 · castSpellUnderSelf:6039 · sabakiZ:6057 · tamaseedsBecomeCreatures:6063 · zeronLink:6066 · zeronBirth:6075 · zeroFoePower:6089 · civBury:6092 · buryOrdered:6117 · voidChoice:6132 · voidPut:6168 · crossSelf:6181 · mustAttackDestroy:6183 · underShield:6190 · crossToEvent:6208 · recross:6212 · yobinionFor:6227 · evolveOntoSelf:6238 · launcherE:6265 · returnBattlers:6296 · stripAllUnder:6302 · shuffleShields:6312 · returnUnderOfChosen:6324 · deckUnderChosen:6334 · thrillingThree:6347 · lockAllBut:6355 · manual:6373 · extraTurn:6385 · foeTopCost:6392 · addCivTurn:6401 · addRaceTurn:6405 · ifTopAll:6416 · flipAnyOwn:6423 · chosenOnTop:6434 · skipRestOfTurn:6439 · ownerTopOrBottom:6448 · chooseName:6461 · useOnce:6481 · zoneGate:6486 · dSwitchFlip:6488 · janken:6494 · evolvePerOwn:6533 · drawByIllustrator:6550 · putPerOwnCost:6564 · winGame:6573 · breakShields:6577 · doubleAttackTriggers:6580 · selfAction:6584 · turnStatic:6648 · unlinkGod:6677 · playFree:6696 · cancelAttack:6715 · flipSelf:6725 · destroyTopCard:6749 · skipBattle:6767 · swapHandMana:6770 · redrawHand:6782 · splitFate:6792 · castSelfTwin:6823 · castOwnTwin:6828 · atNextTurnStart:6847 · atTurnEnd:6848 · useAbilityOf:6852 · godLink:6897 · godUnlink:6912 · swapGraveMana:6923 · shieldForce:6932 · dynamo:6948 · shieldPlus:6959 · handPlay:7001 · revealTopUse:7037 · ninjaChange:7127 · payMana:7147 · nextUseDiscount:7159 · reorderGr:7162 · peekTopVivid:7175 · auraFromMana:7193 · gatherAuras:7207 · moveAuraToOtherGr:7208 · destroyHostAfterBlock:7228 · revealDistinctRaces:7237 · chooseUntap:7257 · countOlUse:7270 · grSummon:7278 · afterAttack:7289 · unlockHyper:7297 · drawWhenDestroyed:7302 · protectBelowChosen:7306 · ownerChoose:7313 · deckSpellDuel:7325 · stealSpells:7354 · noUntapWhileSource:7376 · pickEachCivFromGrave:7381 · revealMatching:7401 · doubleNextEnterTrigger:7426 · borrowAbilities:7429 · bottomThenEvolveSelf:7437 · skipNextUntap:7447 · shuffleElement:7454 · chooseNumber:7467 · numberFromChosen:7477 · lookAtHand:7482 · tapOrUntap:7487 · millFoeUntilCreature:7505 · civPick:7527 · echoFoeHand:7562 · popcorn:7592 · duelistLink:7617 · foeManaZero:7645 · breakAllButChosen:7648 · markLeaveIfAttacked:7654 · openToAttack:7657 · lockPair:7660 · bottomAndRevive:7667 · revealPerHit:7684 · holdTappedBySource:7691 · unblockedDynamoBreak:7694 · revealSpellToCast:7698 · foePicksMyHand:7715 · deckSameNameForChosen:7727 · colorlessExtraBreak:7732 · revealPick:7739 · handUnderCreature:7769 · formerAurasToHand:7783 · grPickSummon:7786 · formerUnderToHand:7805 · foeBuryFaceUp:7809 · putDragheartCreature:7828 · announce:7844 · loseGame:7847 · putSelfFromHand:7850 · fight:7853 · fightPair:7862 · gachinko:7899 · flipShieldFace:7928 · destroyAttackTarget:7934 · uncrossAll:7939 · millDestroyCheaper:7943 · crossFormerGears:7952 · askDiscardShield:7959 · swapBlocker:7968 · gearAndHost:7976 · forceBlock:7986 · conditional:7995 · chooseOne:8000 · lookAtTop:8034 · pickAttackTarget:8037 · redirectAttack:8053 · putSelfOnto:8068 · becomeChosen:8081 · lockAttackUpToChosenCost:8090 · enterFromGrave:8097 · castManaTwins:8100 · mekuraidDone:8136 · powerMod:8142 · grantKeyword:8165 · move:8191 · foeTappedToPile:8197 · millUntil:8203 · ownerSacrifice:8213 · bounce:8218 · toHand:8219 · shieldToHand:8220 · graveyardToHand:8221 · toMana:8222 · toGraveyard:8223 · toShield:8224 · toDeckBottom:8225 · toDeckTop:8226 · putIntoBattle:8227 · battleStrongest:8229 · destroy:8247 · ignoreStayThisTurn:8258 · tap:8261 · untap:8268 · turnFaceDown:8275 · putSelfIntoBattle:8280 · warpSummon:8287 · shuffleDeck:8299 · graveToDeckBottom:8306 · keepOneEachToDeck:8329 · graveyardToDeck:8380 · refreshHandShields:8411 · selfUnder:8442 · underOrShieldPile:8455 · revealTopUseOr:8503 · peekTopUse:8520 · powerPerTop:8555 · revealTopCard:8562 · playRevealed:8624 · soulRaid:8648 · removeOwnSeals:8650 · equipEvolveLink:8652 · awakenLink:8655 · shieldGamble:8658 · playFromHandFree:8678

### execMove
abyss:8851 · battle:8860 · under:8880 · deckTop:8883 · deckBottom:8895 · shieldTop:8897

### emit
CARD_DRAWN:9924 · CREATURE_SUMMONED:9930 · CREATURE_DESTROYED:10024 · CARD_MOVED:10075 · CREATURE_LEFT:10115 · ATTACK_DECLARED:10127 · CREATURE_TAPPED:10158 · SHIELD_LEFT:10173 · UNDER_LEFT:10188 · CARD_TARGETED:10195 · BLOCKED:10202 · BATTLE_WON:10211 · TURN_STARTED:10229 · TURN_ENDED:10232 · BROKE_SHIELDS:10235 · SHIELD_BROKEN:10243 · SHIELD_ADDED:10248 · CARD_DISCARDED:10255 · CARD_PLAYED:10282 · SPELL_CAST:10292

