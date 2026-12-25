---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11016行）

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
- L11011 **export** fn `cancelableSource`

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
- L3179 `hasShieldTrigger`
- L3185 `execShieldTrigger`
- L3245 `spellTriggerGranted`
- L3252 `chosenCount`
- L3259 `conditionalTrigger`
- L3268 `execAttackSwap`
- L3352 `carryAttackCount`
- L3361 `stackFromBattle`
- L3392 `execCommandUnseal`
- L3449 `finalField`
- L3455 `sealsLocked`
- L3464 `sealCard`
- L3483 `afterSealRemoved`
- L3511 `crossGear`
- L3518 `godLinkHeads`
- L3537 `linkGod`
- L3548 `checkForcedAttack`
- L3554 `gearFromUnder`
- L3571 `godHead`
- L3575 `execLeave`
- L4101 `payCandidates`
- L4164 `discardingPlayer`
- L4170 `execEffect`
- L8647 `useFree`
- L8694 `playFree`
- L8730 `becomeTopCreature`
- L8749 `execMove`
- L8891 `popTop`
- L8914 `faceUpShields`
- L8920 `removeFromShield`
- L8938 `placeOnShield`
- L8961 `putUnder`
- L8989 `deckLookReplaced`
- L8996 `underPlaced`
- L9002 `fireHyperspatialTriggers`
- L9017 `setTapped`
- L9026 `moveTo`
- L9036 `putEvolutionFree`
- L9083 `evolveTask`
- L9087 `putIntoBattle`
- L9109 `lookAtTop`
- L9278 `awakenLink`
- L9322 `equipEvolveLink`
- L9358 `splitGodLink`
- L9370 `unlink`
- L9392 `removeOwnSeals`
- L9427 `soulRaid`
- L9460 `stacked`
- L9468 `withTargets`
- L9666 `abilityTasks`
- L9682 `fireElementEntered`
- L9692 `doublesLeave`
- L9699 `turnTriggers`
- L9709 `superTriggerLocked`
- L9713 `triggerFrom`
- L9802 `addSimultaneousSubject`
- L9814 `untapCreature`
- L9830 `graveWatchers`
- L9834 `awake`
- L9839 `triggerOthers`
- L9847 `whoMatches`
- L9852 `emit`
- L10243 `random`
- L10249 `shuffle`
- L10264 `shuffled`
- L10274 `topOfDeck`
- L10279 `draw`
- L10341 `deckToGrave`
- L10351 `shieldStays`
- L10355 `gachinkoWonBy`
- L10362 `tapPay`
- L10370 `moveCard`
- L10706 `deckLockedBy`
- L10711 `checkStateBased`
- L10776 `gameOver`
- L10802 `sendUnderToDeckBottom`
- L10817 `avertLossFromHand`
- L10840 `avertLossDestroySelf`
- L10895 `avertLossDestroyOwn`
- L10941 `avertLossUnder`
- L10957 `avertLoss`
- L10997 `name`
- L11005 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1852 · leave:2247 · commandUnseal:2255 · attackSwap:2258 · attackSwapOrder:2261 · pickTrigger:2274 · stepTrigger:2277 · abilityEnd:2302 · kirifudash:2305 · attackEnd:2321 · linkRelease:2364 · hyperize:2382 · blockStep:2403 · attackResolve:2434 · directAttack:2463 · battle:2469 · battleWon:2718 · beforeBreak:2722 · breakShields:2734 · shieldTrigger:3156 · orderShieldTriggers:3159

### execLeave
stay:3719 · foeTopParity:3722 · discardSelf:3740 · effects:3743 · flipSource:3746 · foeBreaksShield:3752 · releaseCellToHyper:3756 · tapSource:3769 · tapSelf:3772 · underSource:3775 · millCheck:3778 · shedUnder:3790 · underToDeckBottom:3805 · gearBack:3815 · awakenSelf:3825 · unflip:3828 · shedTop:3842 · seal:3856 · escape:3865 · selfToMana:3875 · destroySelf:3878 · shieldToGrave:3881 · forbiddenCores:3896 · detachGear:3906 · faceUpShieldDown:3911 · faceUpShieldToGrave:3922 · avertCost:3940 · payCards:3973 · destroyOther:4013

### execEffect
draw:4180 · addManaFromDeck:4213 · addShieldFromDeck:4215 · choose:4223 · nextSummonDiscount:4228 · sealSelf:4239 · sealToDeckBottom:4242 · useTopIfNamed:4249 · eachChosen:4264 · openPack:4271 · swapShieldsDeck:4302 · castleToHand:4319 · enterOnCards:4334 · grSideways:4349 · grTopToMana:4356 · drawPerManaCivThenBottom:4363 · drawExtra:4371 · peekTopPlay:4374 · manaThenReveal:4386 · gStrikeUsed:4403 · kingCombine:4406 · gachinkoPlay:4422 · twinSpellsThenEnter:4444 · swapElementMana:4466 · markUsed:4493 · deckTopTo:4498 · revealUntilSameCost:4572 · discardRandom:4594 · discardSwap:4639 · faceDownShieldCards:4665 · topTwoAsShield:4675 · fightEach:4690 · offerTrigger:4701 · payTopCard:4704 · paidSummon:4736 · searchEvolveOntoSource:4791 · revealTopMulticolor:4811 · kingSpellDone:4818 · destroyDuplicates:4822 · seal:4840 · repeatSummonTriggers:4844 · parityLock:4851 · stackTwo:4861 · linkGods:4883 · lockSpellCost:4907 · gachinkoRepeat:4917 · revealDistinctTypes:4951 · markUsed:4972 · lockSpellCiv:4975 · graveAuraByDestroyedCost:4992 · grTopToBottom:5009 · untapFormerUnder:5021 · underRandomToGrave:5025 · discardUnder:5039 · optional:5105 · opponentMay:5115 · sBack:5119 · ifChosen:5130 · repeat:5135 · chooseDest:5177 · revealTopAll:5197 · revealUntil:5224 · revealPairByDiscard:5292 · returnThisSpell:5302 · soulRelease:5308 · winIfLastUnder:5326 · extraTurnPerTop:5334 · moveUnderMany:5341 · revealTopLure:5377 · markCreature:5405 · swapShieldDeckTop:5409 · splitPiles:5436 · raceTopThree:5460 · tuckUnder:5490 · flipAll:5507 · flipChosenPsychic:5518 · lockCostOfChosen:5533 · hyperPerChosenCost:5544 · equipChosenWeapon:5549 · attachGear:5574 · buzzRenda:5604 · upToTimes:5644 · magibomber:5654 · attachSelfToAttacker:5688 · lookAttachAura:5693 · grPerOtherAura:5729 · moveAura:5738 · grPerExcess:5745 · recastSelf:5750 · kirikoSpells:5763 · jojoMax:5803 · magiFight:5811 · auraFromGrave:5817 · blockedFoeDown:5823 · revealUntilDestroySmaller:5828 · tapManaQuake:5839 · revealFoePickBury:5863 · budgetPutFromManaGrave:5878 · revealAllRacePutOne:5902 · holdInHyperspatial:5927 · returnHeld:5932 · equipFromHyper:5940 · chooseRace:5966 · revealSpellsUnderSelf:5988 · castSpellUnderSelf:6000 · sabakiZ:6018 · tamaseedsBecomeCreatures:6024 · zeronLink:6027 · zeronBirth:6036 · zeroFoePower:6050 · civBury:6053 · buryOrdered:6078 · voidChoice:6093 · voidPut:6129 · crossSelf:6142 · mustAttackDestroy:6144 · underShield:6151 · crossToEvent:6169 · recross:6173 · yobinionFor:6188 · evolveOntoSelf:6199 · launcherE:6226 · returnBattlers:6257 · stripAllUnder:6263 · shuffleShields:6273 · returnUnderOfChosen:6285 · deckUnderChosen:6295 · thrillingThree:6308 · lockAllBut:6316 · manual:6334 · extraTurn:6346 · foeTopCost:6353 · addCivTurn:6362 · addRaceTurn:6366 · ifTopAll:6377 · flipAnyOwn:6384 · chosenOnTop:6395 · skipRestOfTurn:6400 · ownerTopOrBottom:6409 · chooseName:6422 · useOnce:6442 · zoneGate:6447 · dSwitchFlip:6449 · janken:6455 · evolvePerOwn:6494 · drawByIllustrator:6511 · putPerOwnCost:6525 · winGame:6534 · breakShields:6538 · doubleAttackTriggers:6541 · selfAction:6545 · turnStatic:6609 · unlinkGod:6638 · playFree:6657 · cancelAttack:6676 · flipSelf:6686 · destroyTopCard:6710 · skipBattle:6728 · swapHandMana:6731 · redrawHand:6743 · splitFate:6753 · castSelfTwin:6784 · castOwnTwin:6789 · atNextTurnStart:6808 · atTurnEnd:6809 · useAbilityOf:6813 · godLink:6858 · godUnlink:6873 · swapGraveMana:6884 · shieldForce:6893 · dynamo:6909 · shieldPlus:6920 · handPlay:6962 · revealTopUse:6998 · ninjaChange:7088 · payMana:7108 · nextUseDiscount:7120 · reorderGr:7123 · peekTopVivid:7136 · auraFromMana:7154 · gatherAuras:7168 · moveAuraToOtherGr:7169 · destroyHostAfterBlock:7189 · revealDistinctRaces:7198 · chooseUntap:7218 · countOlUse:7231 · grSummon:7239 · afterAttack:7250 · unlockHyper:7258 · drawWhenDestroyed:7263 · protectBelowChosen:7267 · ownerChoose:7274 · deckSpellDuel:7286 · stealSpells:7315 · noUntapWhileSource:7337 · pickEachCivFromGrave:7342 · revealMatching:7362 · doubleNextEnterTrigger:7387 · borrowAbilities:7390 · bottomThenEvolveSelf:7398 · skipNextUntap:7408 · shuffleElement:7415 · chooseNumber:7428 · numberFromChosen:7438 · lookAtHand:7443 · tapOrUntap:7448 · millFoeUntilCreature:7466 · civPick:7488 · echoFoeHand:7523 · popcorn:7553 · duelistLink:7578 · foeManaZero:7606 · breakAllButChosen:7609 · markLeaveIfAttacked:7615 · openToAttack:7618 · lockPair:7621 · bottomAndRevive:7628 · revealPerHit:7645 · holdTappedBySource:7652 · unblockedDynamoBreak:7655 · revealSpellToCast:7659 · foePicksMyHand:7676 · deckSameNameForChosen:7688 · colorlessExtraBreak:7693 · revealPick:7700 · handUnderCreature:7730 · formerAurasToHand:7744 · grPickSummon:7747 · formerUnderToHand:7766 · foeBuryFaceUp:7770 · putDragheartCreature:7789 · announce:7805 · loseGame:7808 · putSelfFromHand:7811 · fight:7814 · fightPair:7823 · gachinko:7860 · flipShieldFace:7889 · destroyAttackTarget:7895 · uncrossAll:7900 · millDestroyCheaper:7904 · crossFormerGears:7913 · askDiscardShield:7920 · swapBlocker:7929 · gearAndHost:7937 · forceBlock:7947 · conditional:7956 · chooseOne:7961 · lookAtTop:7995 · pickAttackTarget:7998 · redirectAttack:8014 · putSelfOnto:8029 · becomeChosen:8042 · lockAttackUpToChosenCost:8051 · enterFromGrave:8058 · castManaTwins:8061 · mekuraidDone:8097 · powerMod:8103 · grantKeyword:8126 · move:8152 · foeTappedToPile:8158 · millUntil:8164 · ownerSacrifice:8174 · bounce:8179 · toHand:8180 · shieldToHand:8181 · graveyardToHand:8182 · toMana:8183 · toGraveyard:8184 · toShield:8185 · toDeckBottom:8186 · toDeckTop:8187 · putIntoBattle:8188 · destroy:8190 · ignoreStayThisTurn:8201 · tap:8204 · untap:8211 · turnFaceDown:8218 · putSelfIntoBattle:8223 · warpSummon:8230 · shuffleDeck:8242 · graveToDeckBottom:8249 · keepOneEachToDeck:8272 · graveyardToDeck:8323 · refreshHandShields:8354 · selfUnder:8385 · underOrShieldPile:8398 · revealTopUseOr:8446 · peekTopUse:8463 · powerPerTop:8498 · revealTopCard:8505 · playRevealed:8567 · soulRaid:8591 · removeOwnSeals:8593 · equipEvolveLink:8595 · awakenLink:8598 · shieldGamble:8601 · playFromHandFree:8621

### execMove
abyss:8794 · battle:8803 · under:8823 · deckTop:8826 · deckBottom:8838 · shieldTop:8840

### emit
CARD_DRAWN:9858 · CREATURE_SUMMONED:9864 · CREATURE_DESTROYED:9958 · CARD_MOVED:10009 · CREATURE_LEFT:10049 · ATTACK_DECLARED:10061 · CREATURE_TAPPED:10092 · SHIELD_LEFT:10107 · UNDER_LEFT:10122 · CARD_TARGETED:10129 · BLOCKED:10136 · BATTLE_WON:10145 · TURN_STARTED:10163 · TURN_ENDED:10166 · BROKE_SHIELDS:10169 · SHIELD_BROKEN:10177 · SHIELD_ADDED:10182 · CARD_DISCARDED:10189 · CARD_PLAYED:10216 · SPELL_CAST:10226

