---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1977行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L72 fn `baseDef`
- L97 fn `creatureIfMet`
- L109 fn `asTamaseed`
- L117 fn `withGodLinks`
- L138 **export** fn `godLinkKinds`
- L145 **export** fn `psychicBackDef`
- L157 fn `withSouls`
- L177 fn `withSurvivors`
- L191 **export** fn `forbiddenDef`
- L215 **export** fn `isIgnored`
- L225 **export** fn `battleCards`
- L231 **export** fn `battleAndFields`
- L236 **export** fn `castleShields`
- L241 **export** fn `isCastleDef`
- L246 **export** fn `canSummonFromZone`
- L256 **export** fn `canChargeCard`
- L264 **export** fn `graveManaLocked`
- L270 **export** fn `zoneSummonSource`
- L290 fn `shieldCopyDef`
- L298 fn `hyperDef`
- L315 **export** fn `hyperizeCandidates`
- L333 **export** fn `manaHasAllCivs`
- L346 fn `payCivs`
- L353 fn `hasRace`
- L357 **export** fn `matchFilter`
- L367 **export** fn `matchTwinSpellSide`
- L376 fn `matchFilterImpl`
- L532 **export** fn `canTapAbility`
- L539 **export** fn `gearsOn`
- L544 **export** fn `matchFace`
- L568 **export** interface `ActiveStatic`
- L575 **export** fn `activeStatics`
- L579 fn `activeStaticsImpl`
- L602 **export** fn `abilitiesIgnored`
- L612 fn `faceUpShieldsIgnored`
- L616 fn `turnIgnored`
- L630 fn `permanentIgnores`
- L641 **export** fn `spellEffectsIgnored`
- L648 fn `namedIgnored`
- L657 **export** fn `cardLabel`
- L674 **export** fn `shieldTriggerIgnored`
- L691 **export** fn `shieldTriggerLocked`
- L699 fn `ownerMatches`
- L703 fn `appliesToCreature`
- L713 fn `mergeKeywords`
- L728 **export** fn `keywords`
- L732 fn `keywordsImpl`
- L758 **export** fn `withoutAttackLocks`
- L764 **export** fn `ignoresAttackLocks`
- L768 **export** fn `power`
- L772 fn `powerImpl`
- L795 **export** fn `foeCutCandidates`
- L799 **export** fn `breakerCount`
- L819 fn `justDiving`
- L826 **export** fn `isUntargetable`
- L839 **export** fn `cannotBeAttacked`
- L845 **export** fn `oncePerTurnCostMods`
- L866 **export** fn `effectiveCost`
- L874 fn `effectiveCostImpl`
- L956 fn `civFloor`
- L961 **export** fn `evolveCount`
- L966 fn `bestEvolveTotal`
- L973 **export** fn `usesHyperEnergy`
- L985 **export** fn `sasageruCandidates`
- L997 **export** fn `minimalSacrifice`
- L1012 **export** fn `playLimitReached`
- L1027 **export** fn `isAura`
- L1031 **export** fn `isCrossGear`
- L1036 **export** fn `isGrCard`
- L1041 **export** fn `canCross`
- L1051 **export** fn `cannotLeaveNow`
- L1061 **export** fn `cannotLose`
- L1071 **export** fn `handProtected`
- L1076 **export** fn `forcedAttackers`
- L1082 **export** fn `entryBlocked`
- L1100 **export** fn `useBlocked`
- L1119 **export** fn `freeCross`
- L1124 **export** fn `crossCost`
- L1136 **export** fn `crossPayment`
- L1141 **export** fn `playRestriction`
- L1179 **export** fn `isSummoningSick`
- L1188 **export** fn `canAttackWith`
- L1192 fn `canAttackWithImpl`
- L1211 **export** fn `attackTargets`
- L1219 fn `attackTargetsImpl`
- L1266 **export** fn `blockersFor`
- L1296 fn `wantsPermanent`
- L1300 **export** fn `targetCandidates`
- L1329 **export** fn `countQuantity`
- L1363 **export** fn `evalCondition`
- L1588 fn `simpleSpec`
- L1593 **export** fn `multiEvolveSpec`
- L1598 **export** fn `evolveSourceCandidates`
- L1616 fn `slotsMatch`
- L1622 **export** fn `validEvolveSources`
- L1634 **export** fn `defaultEvolveSources`
- L1662 **export** fn `evolutionBases`
- L1680 fn `matchesEvolvesFrom`
- L1689 **export** fn `canBeEvolutionSource`
- L1703 **export** fn `choosePayment`
- L1711 **export** fn `untappedPaySources`
- L1719 **export** fn `manaNumber`
- L1725 **export** fn `payMana`
- L1777 fn `assignCivs`
- L1795 **export** fn `altCost`
- L1806 fn `altCostBase`
- L1833 **export** fn `altPayment`
- L1840 fn `spellUnpayable`
- L1844 **export** fn `altPlaysOf`
- L1861 **export** fn `altUsable`
- L1877 **export** fn `canPlayAlt`
- L1885 **export** fn `fushigiCandidates`
- L1889 **export** fn `canPlay`
- L1893 fn `canPlayImpl`
- L1914 **export** fn `untappedManaCount`
- L1919 **export** fn `resolvingSpells`
- L1926 **export** fn `handCards`
- L1933 **export** fn `zoneList`
- L1937 **export** fn `isIdle`
- L1941 **export** fn `instancesIn`
- L1946 **export** fn `attackSwapCandidates`
- L1973 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1365 · and:1367 · or:1369 · compare:1371 · attackedThisTurn:1376 · linkedWith:1378 · extraTurnNow:1384 · selfIsEvolution:1386 · summonedThisTurn:1392 · castThisTurn:1394 · turnTally:1396 · chosenDistinctNames:1410 · didNot:1414 · leftBattleThisTurn:1416 · shieldLeftThisTurn:1418 · gravePutThisTurn:1420 · enteredFreeThisTurn:1422 · nthAttackThisTurn:1424 · enteredNamedThisTurn:1426 · firstAttackThisTurn:1428 · crossed:1430 · entry:1434 · godLinked:1443 · shieldForce:1445 · selfPower:1449 · paidWithRace:1454 · hadUnderCost:1456 · godLinkCount:1458 · selfMatches:1460 · attackingPlayer:1462 · shieldAddedThisTurn:1464 · discardedThisTurn:1466 · destroyedThisTurn:1468 · attackingCreature:1470 · abareAttack:1472 · firstOwnDestroyed:1476 · selfAttacking:1478 · civsInBattle:1480 · hostAlsoGear:1492 · otherEquipped:1496 · firstOfName:1498 · gearAttached:1500 · ownPowerLargest:1504 · underHas:1508 · leftTapped:1510 · manaMoreThanFoe:1512 · soulKinds:1514 · ownFirstTurn:1516 · battleWinsThisTurn:1518 · brokeShieldThisTurn:1520 · selfTapped:1522 · wonBattleThisTurn:1524 · selfEnteredThisTurn:1526 · attackedWithPower:1528 · subjectEnteredFree:1532 · enteredThisTurn:1534 · hasAura:1538 · olCrossed:1540 · underCount:1544 · opponentTurn:1546 · inExtraTurn:1548 · firstAttackOnMe:1550 · shieldsBrokenThisTurn:1552 · playedFreeThisTurn:1554 · enteredByRevolution:1558 · usedThisTurn:1560 · chosenMatches:1562 · selfEnteredByAlt:1566 · selfHyper:1568 · selfSealed:1570 · manaPutThisTurn:1572 · selfUntappedAtStart:1574 · firstTapThisTurn:1576

