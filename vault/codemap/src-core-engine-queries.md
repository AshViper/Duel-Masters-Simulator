---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2329行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L963 **export** fn `foeCutCandidates`
- L967 **export** fn `breakerCount`
- L988 fn `justDiving`
- L995 **export** fn `isUntargetable`
- L1011 **export** fn `cannotBeAttacked`
- L1017 **export** fn `oncePerTurnCostMods`
- L1038 **export** fn `effectiveCost`
- L1046 fn `effectiveCostImpl`
- L1146 fn `civFloor`
- L1151 **export** fn `evolveCount`
- L1156 fn `bestEvolveTotal`
- L1163 **export** fn `tapDiscount`
- L1169 **export** fn `usesHyperEnergy`
- L1181 **export** fn `sasageruCandidates`
- L1193 **export** fn `minimalSacrifice`
- L1208 **export** fn `playLimitReached`
- L1223 **export** fn `isAura`
- L1228 **export** fn `gearEvolutionBases`
- L1232 **export** fn `isCrossGear`
- L1237 **export** fn `isGrCard`
- L1242 **export** fn `canCross`
- L1252 **export** fn `openDeckTop`
- L1257 **export** fn `cannotLeaveNow`
- L1268 **export** fn `cuteness`
- L1274 **export** fn `cannotLose`
- L1284 **export** fn `handProtected`
- L1289 **export** fn `forcedAttackers`
- L1295 **export** const `sharesGraveSpellCiv`
- L1303 **export** fn `entryBlocked`
- L1323 **export** fn `useBlocked`
- L1343 **export** fn `freeCross`
- L1348 **export** fn `crossCost`
- L1361 **export** fn `crossPayment`
- L1371 **export** fn `playRestriction`
- L1421 **export** fn `isSummoningSick`
- L1430 **export** fn `canAttackWith`
- L1434 fn `canAttackWithImpl`
- L1457 **export** fn `attackTargets`
- L1466 fn `attackTargetsImpl`
- L1529 **export** fn `blockersFor`
- L1562 fn `wantsPermanent`
- L1566 **export** fn `targetCandidates`
- L1598 **export** fn `faceUpShieldCards`
- L1602 **export** fn `countQuantity`
- L1644 **export** fn `evalCondition`
- L1918 fn `simpleSpec`
- L1923 **export** fn `multiEvolveSpec`
- L1928 **export** fn `evolveSourceCandidates`
- L1946 fn `slotsMatch`
- L1952 **export** fn `validEvolveSources`
- L1964 **export** fn `defaultEvolveSources`
- L1992 **export** fn `evolutionBases`
- L2014 fn `matchesEvolvesFrom`
- L2023 **export** fn `canBeEvolutionSource`
- L2037 **export** fn `choosePayment`
- L2045 **export** fn `untappedPaySources`
- L2053 **export** fn `manaNumber`
- L2059 **export** fn `payMana`
- L2115 fn `assignCivs`
- L2133 **export** fn `altCost`
- L2144 fn `altCostBase`
- L2171 **export** fn `altPayment`
- L2178 fn `spellUnpayable`
- L2182 **export** fn `altPlaysOf`
- L2199 **export** fn `altUsable`
- L2215 **export** fn `canPlayAlt`
- L2223 **export** fn `fushigiCandidates`
- L2227 **export** fn `canPlay`
- L2231 fn `canPlayImpl`
- L2252 **export** fn `untappedManaCount`
- L2257 **export** fn `resolvingSpells`
- L2264 **export** fn `handCards`
- L2271 **export** fn `zoneList`
- L2275 **export** fn `isIdle`
- L2279 **export** fn `instancesIn`
- L2284 **export** fn `swapOf`
- L2293 **export** fn `attackSwapCandidates`
- L2325 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1646 · and:1648 · or:1650 · compare:1652 · enteredRaceThisTurn:1659 · attackedThisTurn:1661 · linkedWith:1663 · extraTurnNow:1669 · selfIsEvolution:1671 · summonedThisTurn:1677 · otherBrokeThisTurn:1679 · castThisTurn:1681 · turnTally:1683 · chosenDistinctNames:1701 · didNot:1705 · leftBattleThisTurn:1707 · shieldLeftThisTurn:1709 · gravePutThisTurn:1711 · enteredFreeThisTurn:1713 · nthAttackThisTurn:1715 · enteredNamedThisTurn:1717 · firstAttackThisTurn:1719 · crossed:1721 · entry:1725 · castByName:1734 · godLinked:1736 · shieldForce:1738 · selfPower:1742 · paidWithRace:1747 · hadUnderCost:1749 · godLinkCount:1751 · selfMatches:1753 · attackingPlayer:1755 · shieldAddedThisTurn:1757 · discardedThisTurn:1759 · destroyedThisTurn:1761 · attackingCreature:1764 · abareAttack:1766 · firstOwnDestroyed:1770 · selfAttacking:1772 · civsInBattle:1774 · hostAlsoGear:1786 · otherEquipped:1790 · firstOfName:1792 · gearAttached:1794 · ownPowerLargest:1798 · underHas:1802 · chosenLostBattle:1804 · leftTapped:1806 · manaMoreThanFoe:1808 · soulKinds:1810 · chosenTotalCost:1812 · otherAwokeThisTurn:1814 · goingSecond:1816 · enteredLastOwnTurn:1818 · leftByFoeEffect:1820 · ownFirstTurn:1822 · sameNameCount:1824 · battleWinsThisTurn:1828 · brokeThisAttack:1830 · brokeShieldThisTurn:1832 · selfTapped:1834 · wonBattleThisTurn:1837 · selfEnteredThisTurn:1839 · attackedWithPower:1841 · subjectEnteredFree:1845 · enteredThisTurn:1850 · hasAura:1854 · olCrossed:1858 · underCount:1862 · opponentTurn:1864 · inExtraTurn:1866 · selfUnattackedThisTurn:1868 · firstAttackOnMe:1870 · shieldsBrokenThisTurn:1872 · playedFreeThisTurn:1874 · enteredByRevolution:1878 · usedThisTurn:1880 · chosenMatches:1882 · selfEnteredByAlt:1887 · selfHyper:1890 · selfHasWeapon:1892 · selfFirstTap:1894 · selfAttackCount:1895 · selfSealed:1900 · manaPutThisTurn:1902 · selfUntappedAtStart:1904 · firstTapThisTurn:1906

